import { ai } from './vendor/opponent.mjs';
self.onmessage = ({data:{fen,level,id}}) => {
  try {
    const result = ai(fen, {level,play:false});
    self.postMessage({id,result});
  } catch (error) {
    self.postMessage({id,error:String(error)});
  }
};
