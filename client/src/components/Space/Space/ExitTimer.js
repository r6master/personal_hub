import React from 'react';
import styles from '../Style/Space.module.css'
import BaseModalFrame from '../../Common/Modal/BaseModalFrame';
import { Button } from '@mui/material';
import { useHistory } from 'react-router-dom';
import { useSelector } from 'react-redux';

const btnStyle = {
    borderRadius: '16px',
    padding: '10px 14px',
    textTransform: 'none',
    boxShadow: 'none',
};

const EXIT_TIMER = 1200 // 20 minutes in seconds
const WARNING_TIME = 300 // 5 minutes in seconds


function ExitTimer(props) {
const history = useHistory();
const mainMenus = useSelector(state => state.current_user.data?.menu?.main_menus);

const [isModalOpen, setIsModalOpen] = React.useState(true)
const [timer, setTimer] = React.useState(EXIT_TIMER); 


React.useEffect(() => {
    const countdown = setInterval(() => {
      setTimer((prevTimer) => prevTimer - 1);
    }, 1000);

    return () => clearInterval(countdown);
  }, []);

  React.useEffect(() => {
    const resetTimer = () => {
      setTimer(EXIT_TIMER); // Reset the timer to 20 minutes
    };

    const handleUserActivity = () => {
      resetTimer();
    //   setIsModalOpen(false);
    };

    document.addEventListener('click', handleUserActivity);

    return () => {
      document.removeEventListener('click', handleUserActivity);
    };
  }, []);

  React.useEffect(() => {
    console.log('timer:', timer)
    if (timer === WARNING_TIME) {
      // Show modal 5 minutes before logout
      setIsModalOpen(true);
    }

    if(timer === 0){
        handleMoveToLobby()
    }
  }, [timer]);

  const handleExtendSession = () => {
    // Extend the session, reset the timer, and close the modal
    setTimer(EXIT_TIMER);
    setIsModalOpen(false);
  };

  const handleClose = () => {
    setIsModalOpen(false)
  }

  const handleMoveToLobby = () => {
    history.push(mainMenus[0].url);
}

const modalContent = (
    <div className={styles.ExitTimerModal}>
        <span className='Body2'>Due to inactivity, you will be automatically moved to the lobby in 5 minutes. If you wish to continue, please press the "Extend button".</span>
    </div>
)

const modalAction = (
    <div >
    <Button
   variant="contained"
   onClick={handleExtendSession}
   sx={{ ...btnStyle, backgroundColor: '#3E7BFA' }}
>
   <span className="ButtonText1">Extend</span>
</Button>
    <Button
   variant="contained"
   onClick={handleMoveToLobby}
   sx={{ ...btnStyle, backgroundColor:'#E0E0E0' }}
>
   <span className="ButtonText1">Exit</span>
</Button>
</div>
)


    return (
        <div>
       <BaseModalFrame
       title={'Extend Session'}
       isOpen={isModalOpen}
       contents={modalContent}
       action={modalAction}
       width={450}
       height={250}
       onClose={handleClose}
       />
 
        </div>
    );
}

export default ExitTimer;