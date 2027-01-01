import {firebaseConfig} from './config.js';
const V='https://www.gstatic.com/firebasejs/13.5.1/firebase-';
const [A,U,F]=await Promise.all(['app','auth','firestore'].map(n=>import(V+n+'.js')));
const app=A.initializeApp(firebaseConfig), auth=U.getAuth(app);
const db=F.initializeFirestore(app,{localCache:F.persistentLocalCache({tabManager:F.persistentMultipleTabManager()})});
const col=p=>F.collection(db,'users',auth.currentUser.uid,p);
export const signIn=()=>U.signInWithPopup(auth,new U.GoogleAuthProvider());
export const signOutUser=()=>{warned=false;return U.signOut(auth);};
export const onUser=cb=>U.onAuthStateChanged(auth,cb);
let warned=false; // 6 bộ dữ liệu cùng lỗi thì chỉ báo một lần
export const watch=(p,cb)=>F.onSnapshot(col(p),s=>cb(s.docs.map(d=>({...d.data(),id:d.id}))),e=>{if(!warned){warned=true;alert('Không đọc được dữ liệu ('+e.code+'). Kiểm tra bạn đã đăng nhập đúng Gmail chưa.');}});
// Không await ở giao diện: mất mạng vẫn ghi vào máy ngay
export const save=(p,id,data)=>F.setDoc(id?F.doc(col(p),id):F.doc(col(p)),data).catch(e=>alert('Không lưu được: '+e.code));
export const remove=(p,id)=>F.deleteDoc(F.doc(col(p),id)).catch(e=>alert('Không xoá được: '+e.code));
