import React from 'react';
import BaseModalFrame from '../Common/Modal/BaseModalFrame';
import styles from './Favorite.module.css'
function RequestConfirmModal({isModalOpen, requestee, onRequest, onClose }) {

    const handleRequest = () => {
        onRequest(requestee.userId)
    }

    const modalContent =
        (
            <div className='Body_14pt'>
                {'Do you want to start a collaboration with'} <br/> <span style={{fontWeight:'700'}}>{`${requestee?.userName}(${requestee?.email})`}</span>
            </div>
        )
    

    const modalAction = 
        (
            <div className={styles.FavoriteModalAction}>
                   <div className={styles.FavoriteModalButton} onClick={onClose} style={{backgroundColor:'#808080'}}>
                <span>{'Cancel'}</span>
            </div>
            <div className={styles.FavoriteModalButton} onClick={handleRequest} style={{backgroundColor:'#3e7bfa', marginLeft:'8px'}}>
                <span>{'Request'}</span>
            </div>
            </div>
        )
    

    return (
        <BaseModalFrame 
        title={'Request Collaboration'}
        isOpen={isModalOpen}
        contents={modalContent}
        action={modalAction}
        width={440}
        height={220}
        onClose={onClose}
    />
    );
}

export default RequestConfirmModal;