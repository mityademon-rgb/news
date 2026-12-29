import json,sqlite3,datetime,unittest
import winter_core as c
class NewBank(unittest.TestCase):
 def test_new_and_legacy(self):
  db=sqlite3.connect(':memory:');c.init(db);day=datetime.date(2026,12,29)
  self.assertEqual(len(c.PREDICTIONS),50);self.assertEqual(len(set(c.PREDICTIONS)),50)
  db.execute('INSERT INTO winter_2027_predictions VALUES(?,?,?)',('legacy','2026-12-28',305))
  db.execute('INSERT INTO winter_2027_predictions VALUES(?,?,?)',('legacy','2026-12-29',101));db.commit()
  self.assertEqual(c.open_prediction(db,'legacy',day)['prediction'],c.PREDICTIONS[1])
  self.assertEqual(c.collection(db,'legacy',day)[0]['prediction'],c.PREDICTIONS[5])
  seen=set()
  for i in range(25):
   r=c.open_prediction(db,i,day)
   self.assertEqual(r,c.open_prediction(db,i,day))
   self.assertNotIn(r['prediction'],seen);seen.add(r['prediction'])
  for i in range(1,13):
   d=day+datetime.timedelta(days=i)
   r=c.open_prediction(db,'legacy',d)
   self.assertIn(r['prediction'],c.PREDICTIONS)
  records=db.execute('SELECT COUNT(*) FROM winter_2027_predictions').fetchone()[0]
  self.assertEqual(records,39)
if __name__=='__main__':unittest.main()
