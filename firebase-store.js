import {firebaseConfig} from './firebase-config.js';
import {validateCatalog} from './model.js';
const CDN='https://www.gstatic.com/firebasejs/10.14.1/';
export async function connect(){
  if(!firebaseConfig) return null;
  const [a,f,d]=await Promise.all([import(CDN+'firebase-app.js'),import(CDN+'firebase-auth.js'),import(CDN+'firebase-firestore.js')]);
  const app=a.initializeApp(firebaseConfig);
  const db=d.getFirestore(app),auth=f.getAuth(app);
  const ref=d.doc(db,'catalog','current');
  async function read(){const s=await d.getDocFromServer(ref);return s.exists()?{books:validateCatalog(s.data().books),revision:s.data().revision}:null}
  async function isAdmin(u){if(!u)return false;await u.reload();const token=await u.getIdTokenResult(true);if(!token.claims.email_verified)return false;return (await d.getDocFromServer(d.doc(db,'admins',u.uid))).exists()}
  async function save(rows,expected,action){
    const books=validateCatalog(rows);const u=auth.currentUser;
    if(!await isAdmin(u))throw Error('Không có quyền quản trị.');
    const log=d.doc(d.collection(db,'audit'));
    return d.runTransaction(db,async tx=>{
      const prev=await tx.get(ref), revision=prev.exists()?prev.data().revision:0;
      if(revision!==expected)throw Error('Danh mục đã được cập nhật ở nơi khác. Hãy tải lại trang.');
      tx.set(ref,{books,revision:revision+1,updatedAt:d.serverTimestamp()});
      tx.set(log,{action,revision:revision+1,uid:u.uid,at:d.serverTimestamp(),count:books.length});
      return revision+1;
    })
  }
  return {read,save,isAdmin,auth,watch:fn=>f.onAuthStateChanged(auth,fn),login:(email,pw)=>f.signInWithEmailAndPassword(auth,email,pw),logout:()=>f.signOut(auth),reset:email=>f.sendPasswordResetEmail(auth,email),verify:()=>f.sendEmailVerification(auth.currentUser),changePassword:async(oldPw,newPw)=>{const u=auth.currentUser;await f.reauthenticateWithCredential(u,f.EmailAuthProvider.credential(u.email,oldPw));await f.updatePassword(u,newPw)},history:async()=>{const q=d.query(d.collection(db,'audit'),d.orderBy('revision','desc'),d.limit(30));const s=await d.getDocsFromServer(q);return s.docs.map(x=>x.data())}}
}
