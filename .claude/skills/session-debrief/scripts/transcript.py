#!/usr/bin/env python3
"""Clean up a Driftways session transcript in two passes.

  dump  TRANSCRIPT WORKDIR
      Parse the transcript into WORKDIR/segments.json and a compact,
      greppable view WORKDIR/view.txt ("id [time] speaker: text").

  apply WORKDIR CORRECTIONS OUT [--glossary TSV] [--speakers TEXT]
      Rebuild the transcript from segments.json + a corrections file,
      then the glossary, and write OUT. Prints speaker counts.

Corrections file, one instruction per line (# starts a comment):
  =12-40 Grimbok     speaker of segments 12..40 (inclusive)
  =55 Creed          speaker of one segment
  ~102 new text      replace the text of segment 102
  -230               delete segment 230
  -230-236           delete segments 230..236

Glossary: TSV "regex<TAB>replacement" (no tab = delete the match), applied in order to every segment's
text after the corrections. A segment whose text becomes empty is dropped
(that is how hallucinated lines like "Sous-titres par…" are removed).
The speaker "You" (the GM, per the transcription tool) is renamed "MJ".
"""
import argparse
import json
import re
import sys
from collections import Counter
from pathlib import Path

HEAD = re.compile(r"^### (.+?)\s*$")
SEG = re.compile(r"^\*\[([\d:]+)\]\*\s?(.*)$")


def parse(path):
    lines = Path(path).read_text(encoding="utf-8").split("\n")
    try:
        i = next(n for n, l in enumerate(lines) if l.strip() == "## Transcript")
    except StopIteration:
        sys.exit("No '## Transcript' heading found")
    header = "\n".join(lines[: i + 1])
    speaker, segs = None, []
    for ln in lines[i + 1 :]:
        m = HEAD.match(ln)
        if m:
            speaker = m.group(1)
            continue
        m = SEG.match(ln)
        if m:
            segs.append({"id": len(segs), "t": m.group(1), "speaker": speaker, "text": m.group(2)})
        elif ln.strip() and segs:
            segs[-1]["text"] += " " + ln.strip()
    return header, segs


def ids(spec):
    a, _, b = spec.partition("-")
    return range(int(a), int(b or a) + 1)


def cmd_dump(args):
    header, segs = parse(args.transcript)
    out = Path(args.workdir)
    out.mkdir(parents=True, exist_ok=True)
    (out / "segments.json").write_text(
        json.dumps({"header": header, "segments": segs}, ensure_ascii=False, indent=1), encoding="utf-8"
    )
    with open(out / "view.txt", "w", encoding="utf-8") as f:
        for s in segs:
            f.write(f"{s['id']} [{s['t']}] {s['speaker']}: {s['text']}\n")
    print(f"{len(segs)} segments -> {out/'segments.json'}, {out/'view.txt'}")
    print(Counter(s["speaker"] for s in segs).most_common())


def cmd_apply(args):
    data = json.loads((Path(args.workdir) / "segments.json").read_text(encoding="utf-8"))
    header, segs = data["header"], {s["id"]: dict(s) for s in data["segments"]}
    for s in segs.values():
        if s["speaker"] == "You":
            s["speaker"] = "MJ"

    for n, raw in enumerate(Path(args.corrections).read_text(encoding="utf-8").splitlines(), 1):
        line = raw.strip()
        if not line or line.startswith("#"):
            continue
        op, rest = line[0], line[1:]
        try:
            if op == "=":
                spec, name = rest.split(None, 1)
                for i in ids(spec):
                    if i in segs:
                        segs[i]["speaker"] = name.strip()
            elif op == "~":
                spec, _, text = rest.partition(" ")
                segs[int(spec)]["text"] = text
            elif op == "-":
                for i in ids(rest.strip()):
                    segs.pop(i, None)
            else:
                raise ValueError("unknown op")
        except (ValueError, KeyError) as e:
            sys.exit(f"{args.corrections}:{n}: cannot apply {raw!r} ({e})")

    rules = []
    if args.glossary:
        for raw in Path(args.glossary).read_text(encoding="utf-8").splitlines():
            if raw.strip() and not raw.startswith("#"):
                pat, _, rep = raw.partition("\t")
                rules.append((re.compile(pat.rstrip()), rep))
    kept = []
    for i in sorted(segs):
        s = segs[i]
        for pat, rep in rules:
            s["text"] = pat.sub(rep, s["text"])
        s["text"] = re.sub(r"\s{2,}", " ", s["text"]).strip()
        if s["text"]:
            kept.append(s)

    header = re.sub(r"(- \*\*Segments:\*\* )\d+", rf"\g<1>{len(kept)}", header)
    if args.speakers:
        header = re.sub(r"- \*\*Speakers:\*\* .*", lambda _: f"- **Speakers:** {args.speakers}", header)

    out, prev = [header, ""], object()
    for s in kept:
        if s["speaker"] != prev:
            out += ["", f"### {s['speaker']}", ""]
            prev = s["speaker"]
        out += [f"*[{s['t']}]* {s['text']}", ""]
    Path(args.out).write_text("\n".join(out).rstrip() + "\n", encoding="utf-8")
    print(f"{len(kept)} segments kept ({len(data['segments']) - len(kept)} removed) -> {args.out}")
    print(Counter(s["speaker"] for s in kept).most_common())


def main():
    p = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    sub = p.add_subparsers(required=True)
    d = sub.add_parser("dump")
    d.add_argument("transcript")
    d.add_argument("workdir")
    d.set_defaults(func=cmd_dump)
    a = sub.add_parser("apply")
    a.add_argument("workdir")
    a.add_argument("corrections")
    a.add_argument("out")
    a.add_argument("--glossary")
    a.add_argument("--speakers")
    a.set_defaults(func=cmd_apply)
    args = p.parse_args()
    args.func(args)


if __name__ == "__main__":
    main()
