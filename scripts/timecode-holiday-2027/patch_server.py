"""AST-located reversible patch. Never copy an old canonical server.py over live code."""
import ast,sys
from pathlib import Path
MARK="# TIMECODE_WINTER_2027"
def find_function(tree,name):
 fs=[n for n in ast.walk(tree) if isinstance(n,ast.FunctionDef) and n.name==name]
 if len(fs)!=1:raise RuntimeError('Expected exactly one '+name)
 return fs[0]
def patch(src):
 if MARK in src:raise RuntimeError('Already patched; inspect live source before applying again')
 tree=ast.parse(src);sched=find_function(tree,'scheduler');handlers=[n for n in tree.body if isinstance(n,ast.ClassDef) and n.name=='Handler']
 if len(handlers)!=1:raise RuntimeError('Handler shape changed')
 # Find first ordinary schedule branch, after variable assignment, within existing scheduler try.
 loops=[n for n in sched.body if isinstance(n,ast.While)]
 if len(loops)!=1:raise RuntimeError('Scheduler loop shape changed')
 tr=[n for n in loops[0].body if isinstance(n,ast.Try)]
 if len(tr)!=1:raise RuntimeError('Scheduler exception structure changed')
 candidates=[n for n in tr[0].body if isinstance(n,ast.If) and any(isinstance(v,ast.Name) and v.id=='clock' for v in ast.walk(n.test))]
 if not candidates:raise RuntimeError('No ordinary scheduler slot anchor')
 a=candidates[0];prior=tr[0].body[:tr[0].body.index(a)]
 if not any(isinstance(n,ast.Assign) and any(isinstance(t,ast.Name) and t.id=='t' for t in n.targets) for n in prior):raise RuntimeError('Scheduler current-time anchor unavailable')
 def method(name):
  ms=[n for n in handlers[0].body if isinstance(n,ast.FunctionDef) and n.name==name]
  if len(ms)!=1:raise RuntimeError('Handler '+name+' changed')
  return ms[0].body[0]
 main=[n for n in tree.body if isinstance(n,ast.If) and "__name__" in ast.unparse(n.test) and "__main__" in ast.unparse(n.test)]
 if len(main)!=1:raise RuntimeError('Top-level runtime launch anchor changed')
 inserts=[(a.lineno-1,' '*a.col_offset+'if winter_mode.scheduler_gate(t): '+MARK+'\n'+' '*(a.col_offset+4)+'time.sleep(20)\n'+' '*(a.col_offset+4)+'continue\n')]
 for name in ('do_GET','do_POST'):
  n=method(name);inserts.append((n.lineno-1,' '*n.col_offset+'if winter_mode.http_'+name[3:].lower()+'(self): return '+MARK+'\n'))
 inserts.append((main[0].lineno-1,'from winter2027 import winter_mode '+MARK+'\nwinter_mode.install(globals())\n\n'))
 lines=src.splitlines(keepends=True)
 for idx,text in sorted(inserts,reverse=True):lines.insert(idx,text)
 out=''.join(lines);ast.parse(out);return out
if __name__=='__main__':
 p=Path(sys.argv[1]);out=patch(p.read_text());dest=Path(sys.argv[2]);dest.write_text(out);compile(out,str(dest),'exec');print('AST patch verified; ordinary code unchanged except 4 insertion sites')
