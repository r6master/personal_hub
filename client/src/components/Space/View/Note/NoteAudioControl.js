import React from 'react';
import styles from '../../Style/Space.module.css';
import Trash2 from '../../../Common/Icon/Trash2';

function NoteAudioControl({ audioUrl, onDelete }) {
    return (
        <div className={styles.AudioControl}>
            <>
                <audio  src={audioUrl ? audioUrl : ''} controls></audio>
                <button className={styles.DeleteAudioBtn} onClick={onDelete} disabled={audioUrl ? false : true}>
                    <Trash2 size={24} />
                </button>
            </>
        </div>
    );
}

export default NoteAudioControl;
