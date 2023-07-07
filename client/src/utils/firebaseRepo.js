//src/service/repository.js
import { db } from './firebase';

class FirebaseRepository {
    storeApiAddress(userID, address) {
        db.ref(`${userID}/${address.id}`).set(address);
    }

    deleteApiAddress(userID, address) {
        db.ref(`${userID}/${address.id}`).remove();
    }
    readApiAddress(userID, onUpdate) {
        const dbRef = db.ref(`${userID}`);
        dbRef.on('value', snapshot => {
            const data = snapshot.val();
            data && onUpdate(data);
        })
        return dbRef.off;
    }
}
export default FirebaseRepository;