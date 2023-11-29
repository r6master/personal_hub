import React from 'react';
import styles from '../../Style/GroupManagement.module.css'

function GroupManagementButton(props) {
    const {text, onClick, color} = props;

    const [buttonColor, setButtonColor] = React.useState('#3e7bfa')

    React.useEffect(()=> {
        if(color){
            setButtonColor(color)
        }
    },[color])

    return (
        <div className={styles.GroupManagementButton} onClick={onClick} style={{backgroundColor:buttonColor}}>
            <span>{text}</span>
        </div>
    );
}

export default GroupManagementButton;