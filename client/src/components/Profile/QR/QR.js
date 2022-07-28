import * as React from 'react';
import QRCode from 'qrcode.react';
import { useSelector } from 'react-redux';
import axios from 'axios';
import { checkTokenExpire } from '../../../utils/auth';
import '../Style/Profile.css';
import BaseFrameButton from '../../Common/Button/BaseFrame';
import * as ColorTypes from '../../Common/Style/ColorType';
import html2canvas from 'html2canvas';

const QR = props => {
    const current_user = useSelector(state => state.current_user);
    const [qr, setQr] = React.useState(null);
    const ref = React.useRef();

    React.useEffect(() => {
        if (current_user.data) {
            fetchQR(current_user.data.id);
        }
        return () => setQr(null);
    }, [current_user]);

    const fetchQR = async id => {
        const request = await axios.get(`/api/qr?id=${id}`, await checkTokenExpire());
        let { is_success, result } = request.data;
        if (is_success) {
            setQr(result+ '&module_name=zinnoHUB');
        }
        return is_success;
    };

    const handleClickSave = () =>{
        html2canvas(ref.current).then(canvas=>{
            var link = document.createElement("a");
            link.download = 'qr.png';
            link.href=canvas.toDataURL();
            document.body.appendChild(link);
            link.click();
        })
    }

    return (
        <div className="QRLayout">
            <div className="QRContainer" ref={ref}>
                <label>{`${current_user.data.first_name} ${current_user.data.last_name}`}</label>
                {qr && <QRCode value={JSON.stringify(qr)} size={300} />}
            </div>
            <BaseFrameButton
                    onClick={handleClickSave}
                    icon={null}
                    isOutlined={true}
                    isLoading={false}
                    width="18.75rem"
                    height="1.875rem"
                    colorType={ColorTypes.MAINBLUE}
                    title="Save"
                />
        </div>
    );
};

export default QR;
