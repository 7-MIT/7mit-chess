/* Web Worker: menjalankan AI di thread terpisah supaya UI tidak membeku. */
importScripts('chess.js', 'ai.js');
onmessage = e => {
  const id = e.data.id;
  let res;
  try { res = ChessAI.handle(e.data, m => postMessage(Object.assign({ id }, m))); } catch (err) { res = { error: String(err) }; }
  postMessage(Object.assign({ id }, res));
};
