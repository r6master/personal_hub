//src/service/repository.js
import { fireStore } from './firebase';
import { collection, doc, setDoc, getDoc, query, where, addDoc, deleteDoc, updateDoc, deleteField, getDocs } from "firebase/firestore";

export async function getInappNotifications(userID) {
    const notiRef = collection(fireStore, `users/${userID}/notifications`);
    let notifications = null;
    
    // Create a query against the collection.
    const q = query(notiRef, where("time_read", "==", null));

    const querySnapshot = await getDocs(q);
    querySnapshot.forEach((doc) => {
      // doc.data() is never undefined for query doc snapshots
      console.log(doc.id, " => ", doc.data());
      notifications = doc.data();
    });

    return notifications;
}

export async function storeApiAddress(email, address) {
    try {
        const docRef = await setDoc(doc(fireStore, 'users', email), {
            api_address: address
        });
        console.log("API address document written with ID: ", docRef.id);
    } catch (error) {
        console.error("Error adding document: ", error);
    }
}

export async function setLoginStatus(email, isLogin) {
    try {
        const loginRef = doc(fireStore, 'users', email);
        if (isLogin) {
            await updateDoc(loginRef, {
                time_login: Date.now()
            });

            console.log("Login document written with ID: ", loginRef.id);
        } else {
            await updateDoc(loginRef, {
                time_login: null
            });
            console.log("Login document cleared");
        }
    } catch (error) {
        console.error("Error adding document: ", error);
    }
}

export async function getApiAddress(email) {
    const docRef = doc(fireStore, 'users', email);
    const docSnap = await getDoc(docRef);
    let address;

    if (docSnap.exists()) {
        address = docSnap.data().api_address;
    } else {
      // docSnap.data() will be undefined in this case
      console.log("No such document!");
    }

    return address;
}