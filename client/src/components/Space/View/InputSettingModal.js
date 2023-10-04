import React from 'react';
import BaseFrameModal from './SpaceModalFrame';
import styles from '../Style/Space.module.css'
import SelectBoxFrame from '../../Common/SelectBox/BaseFrameV2';
import { useDispatch, useSelector } from 'react-redux';
import { setSpaceLocalDevice } from '../../../actions';

function InputSettingModal({isOpen, onClose, onCameraSelect}) {
    const dispatch = useDispatch();

    const agoraUser = useSelector(state => state.space.agora.users);
    const localDevice = useSelector(state => state.space.local_device);
    const currentUserId = useSelector(state =>state.current_user.data.id)
    const selectedCamLabel = useSelector(state => state.space.local_device.selected_cam.label)
    const selectedMicLabel = useSelector(state => state.space.local_device.selected_mic.label)

    const [camDevices, setCamDevices] = React.useState([]);
    const [micDevices, setMicDevices] = React.useState([]);




    React.useEffect(async() => {
        if(!localDevice)return
        const camSelectItem = localDevice.cam.map(cam =>{
            return {name:cam.label, type:cam.deviceId}
        })
        setCamDevices(camSelectItem)
    }, [localDevice?.cam]);

    React.useEffect(async() => {
        if(!localDevice)return
        const micSelectItem = localDevice.mic.map(mic =>{
            return {name:mic.label, type:mic.deviceId}
        })

        setMicDevices(micSelectItem)
    }, [localDevice?.mic]);



   const handleChangeCamSource = (element) =>{
    dispatch(setSpaceLocalDevice({deviceType:'cam', data:{deviceId:element.type, label:element.name}}));
    
   }
   const handleChangeMicSource = (element) =>{
    dispatch(setSpaceLocalDevice({deviceType:'mic', data:{deviceId:element.type, label:element.name}}));
    
   }
   

    const content = (
        <div className={styles.InputSettingsContent}>
                   <div >
                <label>Camera </label>
                <SelectBoxFrame
                            isHideAll={true}
                            title={selectedCamLabel ? selectedCamLabel : 'Camera'}
                            item={camDevices}
                            width={'300'}
                            onChange={handleChangeCamSource}
                        />
            </div>
                   <div >
                <label>Microphone </label>
                <SelectBoxFrame
                            isHideAll={true}
                            title={selectedMicLabel ? selectedMicLabel : 'Microphone'}
                            item={micDevices}
                            width={'300'}
                            onChange={handleChangeMicSource}
                        />
            </div>
        </div>
    )


    return (
        <BaseFrameModal
        title={'Input settings'}
        isOpen={isOpen}
        isRightClose={true}
        onClick={onClose}
        // isHeader={isInviteModalOpen ? false : true}
        contents={content}
        action={null}
        width={'400px'}
        height={'300px'}
    />
    );
}

export default InputSettingModal;