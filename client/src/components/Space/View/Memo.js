import * as React from 'react';
import { useSelector } from 'react-redux';
import '../Style/Space.css';
import PlusSlimIcon from '../../Common/Icon/PlusSlim';
import CrossIcon from '../../Common/Icon/Cross';
import UserAvatar from '../../Common/ETC/UserAvatar';
import { getLocalTime } from '../../../utils/getLocalTime';
import { checkTokenExpire } from '../../../utils/auth';
import axios from 'axios';

const Memo = props => {
    const { content, onNotificationOpen, onClose } = props;
    const initValues = {
        space_id: null,
        content: null,
        data: '',
    };
    const space = useSelector(state => state.spaces.space);
    const memos = useSelector(state => state.spaces.space.memos);
    const [values, setValues] = React.useState(initValues);
    const [isCreateMode, setIsCreateMode] = React.useState(false);

    React.useEffect(() => {
        setValues({
            space_id: space.id,
            content: content,
            data: '',
        });
    }, [isCreateMode]);

    const handleCreateMemo = async () => {
        const request = await axios.post(
            '/api/memo',
            {
                space_id: values.space_id,
                content_id: values.content && values.content.id,
                data: values.data,
            },
            await checkTokenExpire(),
        );
        const { is_success } = request.data;
        if (is_success) {
            setIsCreateMode(!isCreateMode);
            onNotificationOpen('Memo has been added successfully', 'success');
        } else {
            onNotificationOpen('Error while creating memo', 'error');
        }
    };

    const renderMemoCard = () => {
        if (!memos) return;

        let result = [];
        for (let i = 0; i < memos.length; i++) {
            result.push(
                <>
                    <div className="MemoCard">
                        <div className="Caption1 ContentName">{memos[i].content_name}</div>
                        <UserAvatar
                            user={{
                                user_id: memos[i].user_id,
                                first_name: memos[i].first_name,
                                last_name: memos[i].last_name,
                                profile_url: memos[i].profile_url,
                            }}
                            size={28}
                        />
                        <label className="Caption1 UserName">{`${memos[i].first_name} ${memos[i].last_name}`}</label>
                        <label className="Caption2 TimeCreated">
                            {getLocalTime(memos[i].time_created).fullDateTime}
                        </label>
                        <div className="InputText Data">{memos[i].data}</div>
                    </div>
                    {isCreateMode && <div className="BottomBolder"></div>}
                </>,
            );
        }
        return result;
    };

    const renderCreateMemo = () => {
        return (
            <div className="CreateMemoContainer">
                <div className="Main">
                    <label className="Caption1 ContentName">
                        {values.content && values.content.title}
                    </label>
                    <textarea
                        className="InputText Data"
                        value={values.data}
                        onChange={e =>
                            setValues({
                                ...values,
                                data: e.target.value,
                            })
                        }
                        placeholder="Add note..."
                    ></textarea>
                </div>
                <div className="Footer">
                    <button
                        className="ButtonText4 Cancel"
                        onClick={() => setIsCreateMode(!isCreateMode)}
                    >
                        Cancel
                    </button>
                    <button className="ButtonText3 Save" onClick={handleCreateMemo}>
                        Save
                    </button>
                </div>
            </div>
        );
    };

    return (
        <div className="Memo">
            {!isCreateMode && (
                <div className="Top">
                    <button className="AddMemo" onClick={() => setIsCreateMode(!isCreateMode)}>
                        <PlusSlimIcon color="#3E7BFA" size={24} />
                        <label className="ButtonText3">Add note</label>
                    </button>
                    <button className="CloseMemo" onClick={onClose}>
                        <CrossIcon color="#B2B2B2" size={24} />
                    </button>
                </div>
            )}

            <div className="Content">
                {isCreateMode && renderCreateMemo()}
                {isCreateMode && <div className="BottomBolder"></div>}
                {renderMemoCard()}
            </div>
        </div>
    );
};

export default Memo;
