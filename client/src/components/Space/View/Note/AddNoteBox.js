import React from 'react';
import styles from '../../Style/Space.module.css'
import Edit2 from '../../../Common/Icon/Edit2';
import { TextField } from '@mui/material';

const  AddNoteBox = () =>{
    return (
        <div className={styles.NoteFooter}>
            <button className={styles.NoteOptionButton}>+</button>
            <textarea className={styles.NoteInput} type="text" name="note" rows={'1'}/>
            {/* <TextField
          label="Multiline"
          multiline
          maxRows={3}
        /> */}
            <Edit2/>
        </div>
    );
}

export default AddNoteBox;