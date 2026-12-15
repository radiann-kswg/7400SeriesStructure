"""型番別記事、索引、公開 Collection の資料参照と観測点を照合する。通信は行わない。"""

import argparse
import json
import re
from collections import Counter
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
PARTS = ROOT / "parts"
USAGE = "https://github.com/radiann-kswg/7400SeriesCollection/blob/main/usage/"
LINK = re.compile(r"\]\(([^)]+)\)")
PDF = re.compile(r"PDF p\.(\d+)")
PAGE = re.compile(r"#page=([1-9]\d*)$")
CITE = "**動作例の照合**"


def read(path):
    return path.read_text(encoding="utf-8-sig")


def diagram_lines(directory):
    """観測点の表記は動作図の条件列と出力系列に基づく。"""
    result = {}
    for line in read(directory / "scripts/usage_diagrams.txt").splitlines():
        if line.startswith("74x"):
            part, _, stages, *signals = line.split("|")
            if part in result:
                raise ValueError(f"{part} の動作図の定義が重複")
            values = []
            for signal in signals:
                if signal.startswith("O:"):
                    _, name, sequence = signal.split(":", 2)
                    values.append(f"{name} `{sequence.replace(',', ' → ')}`")
            result[part] = [f"`{stages.replace(',', ' → ')}`", *values]
    return result


def collection_checks(directory, category, part, body, diagrams):
    relative = f"{category}/{part}/{part}.md"
    if f"]({USAGE}{relative})" not in body:
        yield f"Collection の参照先が {relative} と一致しない"
    page = directory / "usage" / relative
    if not page.is_file():
        yield "使用例ファイルがない"
        return
    lines = [line.split(CITE, 1)[1].strip() for line in read(page).splitlines() if CITE in line]
    if part not in diagrams:
        if lines or "## 動作例から読む信号経路" in body:
            yield "動作図の定義がない"
        return
    if len(lines) != 1:
        yield "動作例の照合記録が一つに定まらない"
        return
    source = lines[0]
    url = LINK.search(source)
    page_number = PDF.search(source)
    if url is None or page_number is None:
        yield "照合記録の資料 URL または PDF ページがない"
        return
    target = url[1].split("#")[0] + "#page=" + page_number[1]
    # 複数の出典がある記録では、個別資料にも記事側でページを補うことがある。
    if re.sub(r"#page=\d+", "", source) not in re.sub(r"#page=\d+", "", body) or target not in body:
        yield "動作例の実型番・資料・版・参照ページ・照合条件を再確認"
    for item in diagrams[part]:
        if item not in body:
            yield f"動作図の条件または観測値が一致しない {item}"


def article_checks(part, body, row):
    if not body.startswith(f"# {part} "):
        yield "見出しの型番が違う"
    if not row.startswith(f"| [{part}]({part}.md) |"):
        yield "型番索引のリンクが違う"
    if USAGE not in body:
        return
    if "## 資料の確認待ち" in body:
        if "機能未照合" not in row:
            yield "資料保留が索引で区別されていない"
        return
    if "読み取り信頼度" not in body or not re.search(r"\d{4}-\d\d-\d\d", body):
        yield "確認日または読み取り信頼度がない"
    targets = re.findall(r"\[([^\]]+) p\.(\d+)\]\(([^)]+)\)", row)
    if not targets:
        yield "索引にページ指定の資料がない"
    for variant, page, url in targets:
        if not url.endswith("#page=" + page) or f"]({url})" not in body or variant not in body:
            yield f"索引と記事の参照先が違う {variant} p.{page}"
    for line in body.splitlines():
        if "PDF p." not in line:
            continue
        pages = PDF.findall(line)
        links = [match[1] for url in LINK.findall(line) if (match := PAGE.search(url))]
        if links and pages != links:
            yield "PDF の表示ページとリンクの開始ページが違う"


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--collection", type=Path, help="7400SeriesCollection の作業コピー")
    collection = parser.parse_args().collection
    articles = {p.stem: read(p) for p in PARTS.glob("74x*.md")}
    index = read(PARTS / "README.md")
    matches = list(re.finditer(r"^\| \[(74x\d+)\].*$", index, re.MULTILINE))
    entries = [match[1] for match in matches]
    rows = {match[1]: match[0] for match in matches}
    errors = []
    if entries != sorted(articles, key=lambda part: int(part[3:])):
        errors.append("型番索引に重複・不足・順序違いがある")
    for url in set(LINK.findall(index + "\n" + "\n".join(articles.values()))):
        if url.startswith(("https://", "http://", "#")):
            continue
        relative, _, anchor = url.partition("#")
        path = (PARTS / relative).resolve()
        if not path.is_relative_to(ROOT) or not path.is_file():
            errors.append(f"リンク先がない {url}")
        elif anchor and path.suffix == ".md":
            headings = re.findall(r"^#+ (.+)$", read(path), re.MULTILINE)
            names = {re.sub(r"[^\w\- ]", "", h.lower()).replace(" ", "-") for h in headings}
            if anchor not in names:
                errors.append(f"リンク先に見出しがない {url}")

    sources = json.loads(read(ROOT / "scripts/virtual_part_sources.json"))
    model_ids = {row["part"] for row in sources}
    if model_ids - articles.keys():
        errors.append("仮想モデルに対する既存記事が不足")
    catalog = {k for k, s in articles.items() if USAGE in s}
    if collection:
        master = json.loads(read(collection / "overview/7400_series_ic_overview.json"))
        categories = {row["PartNumber"]: row["Category"] for row in master}
        diagrams = diagram_lines(collection)
        if len(master) != len(categories):
            errors.append("Collection の型番が重複している")
        for part in sorted(catalog ^ categories.keys()):
            errors.append(f"{part} 公開マスターと記事の集合が一致しない")
        for part in sorted(catalog & categories.keys()):
            for issue in collection_checks(collection, categories[part], part, articles[part], diagrams):
                errors.append(f"{part} {issue}")

    counts = Counter()
    for part, body in articles.items():
        for issue in article_checks(part, body, rows.get(part, "")):
            errors.append(f"{part} {issue}")
        if part in catalog:
            if "## 動作例から読む信号経路" in body:
                counts["動作図"] += 1
            elif "## 資料の確認待ち" in body:
                counts["確認待ち"] += 1
            else:
                counts["機能・構成"] += 1
            if "## メーカー図の読みどころ" in body:
                counts["TI 図"] += 1
    print(f"記事 {len(articles)}、Collection 対応 {len(catalog)}、{dict(sorted(counts.items()))}")
    for error in errors:
        print(error)
    print(f"不一致 {len(errors)}")
    return 1 if errors else 0


if __name__ == "__main__":
    raise SystemExit(main())
