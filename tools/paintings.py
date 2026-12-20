"""Collect only the plates actually referenced by this edition."""
from pathlib import Path
import re


def paintings(root: Path):
    cinema = (root/'js/cinema.js').read_text(encoding='utf8')
    return sorted(set(re.findall(r"['\"]((?:scenes|endings)/[0-9]+)['\"]", cinema)))
