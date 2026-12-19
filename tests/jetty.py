"""From a blank save, change letter eight, decline the roll and still sign the cloth record."""
from browser import q, js, c, act, close, errors, b, p


def next_page():
    c('#next')
    close()


def jetty():
    c('#sites')
    c('[data-site="4"]')
    c('#mapActs .primary')
    c('#observe')
    c('[data-pin="2"]')


c('#gear')
q.check('#reduce')
act('回到游戏')
for _ in range(9):
    next_page()
jetty()
assert '看水里的针脚' not in q.inner_text('#inside')
close()
c('#backDesk')
c('.entry:nth-child(8)')
c('#mark')
act('折回石圈')
next_page()
jetty()
assert '看水里的针脚' in q.inner_text('#inside')
before = js('[state.oil,state.san,state.sight,state.exposed]')
act('看水里的针脚')
act('移开目光')
assert js('[state.oil,state.san,state.sight,state.exposed]') == before
c('#backDesk')
c('#mark')
act('先叫女仆')
next_page()
next_page()
c('#hearing')
act('送酒女仆')
act('袖边的针脚')
assert '同一张纸样' in q.inner_text('#mouth')
close()
c('#ledger')
c('[data-rec="1"]')
for kind, text in [('who','两家'), ('what','共用袖纹'), ('proofs','黑布 · 断口'), ('proofs','袖边纸样')]:
    q.locator(f'[data-slot="{kind}"]').filter(has_text=text).first.click()
act('核验并签字')
q.reload()
assert js("confirmed(1) && !held(4) && !held('waterThread') && !state.submitted.includes(4)")
assert not errors, errors
print('Fresh save, letter eight rewrite, declined roll, independent cloth record and reload OK')
b.close()
p.stop()
