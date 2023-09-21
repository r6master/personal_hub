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



   const handleChangeVideoSource = (element) =>{
    dispatch(setSpaceLocalDevice({deviceType:'cam', data:{deviceId:element.type, label:element.name}}));
    //    onCameraSelect(element.type);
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
                            onChange={handleChangeVideoSource}
                        />
            </div>
                   <div >
                <label>Microphone </label>
                <SelectBoxFrame
                            isHideAll={true}
                            title={'Microphone'}
                            item={micDevices}
                            width={'300'}
                            onChange={handleChangeVideoSource}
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
        // height={'auto'}
    />
    );
}

export default InputSettingModal;