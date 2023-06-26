//src/service/repository.js
import { fireStore } from './firebase';
import { collection, doc, setDoc, getDoc, addDoc, deleteDoc, updateDoc, deleteField, getDocs } from "firebase/firestore";


export async function storeApiAddress(userID, address) {
    try {
        const docRef = await setDoc(doc(fireStore, 'users', userID), {
            api_address: address
        });
        console.log("API address document written with ID: ", docRef.id);
    } catch (error) {
        console.error("Error adding document: ", error);
    }
}

export async function setLoginStatus(userID, isLogin) {
    try {
        if (isLogin) {
            const loginRef = doc(fireStore, 'users', userID);

            await updateDoc(loginRef, {
                time_login: Date.now()
            });

            console.log("Login document written with ID: ", loginRef.id);
        } else {
            const loginTimeRef = doc(fireStore, 'users', userID);

            await updateDoc(loginTimeRef, {
                time_login: deleteField()
            });
            console.log("Login document cleared");
        }
    } catch (error) {
        console.error("Error adding document: ", error);
    }
}

export async function getApiAddress(userID) {
    const docRef = doc(fireStore, 'users', userID);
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