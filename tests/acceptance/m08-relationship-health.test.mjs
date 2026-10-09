import { test } from 'node:test';
// M8: social-exchange model.
test.todo('ledger records Give and Ask per contact from sent-message classification');
test.todo('reciprocity score combines replies, latency, give/ask balance, and recency');
test.todo('score is explainable: each contact shows the events behind the number');
test.todo('over-asked contacts trigger a "give first" suggestion, never an automatic send');
test.todo('open-loop tracker moves request → promise → done from reply heuristics plus manual override');
test.todo('negative signals (unsubscribe, complaint) suppress immediately and permanently');
