import { fireStore } from './firebase';
import {
    collection,
    doc,
    setDoc,
    getDoc,
    query,
    where,
    addDoc,
    deleteDoc,
    updateDoc,
    deleteField,
    getDocs,
    onSnapshot
} from 'firebase/firestore';

export function subscribeNotification(userID, callback) {
    const notiRef = collection(fireStore, `users/${userID}/notifications`);
    
    // onSnapshot을 사용하여 실시간 업데이트 감지
    const q = query(notiRef, where('time_read', '==', null));
    const unsubscribe = onSnapshot(q, (snapshot) => {
        const updatedSnapshots= snapshot.docChanges();
        for(let i = 0; i < updatedSnapshots.length; i++) {
            if(updatedSnapshots[i].type === 'added') {
                //안읽은 노티 발생
                callback(true);
                break;
            }
        }
    });

    // 구독 해제용 함수 반환
    return unsubscribe;
}

export async function getInappNotifications(userID) {
    try {
        const notiRef = collection(fireStore, `users/${userID}/notifications`);
        let notifications = [];

        // Create a query against the collection.
        const q = query(notiRef, where('time_read', '==', null));

        const querySnapshot = await getDocs(q);
        querySnapshot.forEach(doc => {
            notifications.push({ ...doc.data(), id: doc.id });
        });

        return notifications;
    } catch (error) {
        console.error(error.message);
        return [];
    }
}

export async function setInappNotificationRead(userID, targetID, timeRead) {
    try {
        if (targetID) {
            //단일 타겟
            const notiRef = doc(fireStore, `users/${userID}/notifications/${targetID}`);

            // Set the "capital" field of the city 'DC'
            updateDoc(notiRef, { time_read: timeRead })
                .then(() => {})
                .catch(error => {
                    console.error('Error updating document:', error);
                });
        } else {
            //전체 타겟 - 전체 타겟은 read all만 가능
            if (timeRead) {
                const notiRef = collection(fireStore, `users/${userID}/notifications`);
                const q = query(notiRef, where('time_read', '==', null));

                const querySnapshot = await getDocs(q);
                querySnapshot.forEach(document => {
                    const ref = doc(fireStore, `users/${userID}/notifications/${document.id}`);
                    updateDoc(ref, { time_read: timeRead })
                        .then(() => {})
                        .catch(error => {
                            console.error('Error updating document:', error);
                        });
                });
            }
        }
    } catch (error) {
        console.error(error.message);
    }
}

export async function storeApiAddress(email, address) {
    try {
        const docRef = await setDoc(doc(fireStore, 'users', email), {
            api_address: address,
        });
        console.log('API address document written with ID: ', docRef.id);
    } catch (error) {
        console.error('Error adding document: ', error);
    }
}

export async function setLoginStatus(email, isLogin) {
    try {
        const loginRef = doc(fireStore, 'users', email);
        if (isLogin) {
            await updateDoc(loginRef, {
                time_login: Date.now(),
            });

            console.log('Login document written with ID: ', loginRef.id);
        } else {
            await updateDoc(loginRef, {
                time_login: null,
            });
            console.log('Login document cleared');
        }
    } catch (error) {
        console.error('Error adding document: ', error);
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
        console.log('No such document!');
    }

    return address;
}
