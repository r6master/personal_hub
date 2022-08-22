import * as React from 'react';
import BaseFrameModal from '../../Common/Modal/BaseFrame';
import ButtonBaseFrame from '../../Common/Button/BaseFrame';
import CameraButton from '../../Common/Button/Camera';
import TrashButton from '../../Common/Button/Trash';
import PlanSelectBox from '../../Common/SelectBox/Plan';
import '../Style/Company.css';
import { getBase64Async } from '../../../utils/getBase64Async';
import { useDispatch, useSelector } from 'react-redux';
import DatePicker from 'react-datepicker';
import 'react-datepicker/dist/react-datepicker.css';

const AddCompanyModal = props => {
    const { isOpen, onClose, onAddCompany } = props;
    const dispatch = useDispatch();
    const plans = useSelector(state => state.plans.plans);
    const [thumbnailUrl, setThumbnailUrl] = React.useState('/icon/image.png');
    const [values, setValues] = React.useState({
        name: '',
        description: '',
        blob: null,
        plan_id: null,
        time_from: null,
        time_to: null,
    });

    React.useEffect(() => {
        if (!plans || plans.length <= 0) return;
        setValues({ ...values, plan_id: plans[0].id });
    }, [plans]);

    React.useEffect(() => {
        initValues();
    }, [isOpen]);

    const initValues = () => {
        setThumbnailUrl('/icon/image.png');
        setValues({
            name: '',
            description: '',
            blob: null,
            plan_id: null,
            time_from: null,
            time_to: null,
        });
    };

    const handleInputChange = prop => event => {
        setValues({
            ...values,
            [prop]: event.target.value,
        });
    };

    const handleChangeThumbnail = async event => {
        setThumbnailUrl(URL.createObjectURL(event.target.files[0]));
        setValues({
            ...values,
            blob: await getBase64Async(event.target.files[0]),
        });
    };

    const handleThumbnailRemove = event => {
        setThumbnailUrl('/icon/image.png');
        setValues({
            ...values,
            blob: null,
        });
    };

    const renderContent = () => {
        return (
            <div className="CompanyContainer">
                <div className="Content">
                    <div className="InformationConatiner">
                        <label className="SmallTitle">Basic Information</label>
                        <div className="Information">
                            <div className="InputBox">
                                <input
                                    type="text"
                                    id="name"
                                    name="name"
                                    placeholder="name"
                                    value={values.name}
                                    onChange={handleInputChange('name')}
                                />
                                <input
                                    type="text"
                                    id="description"
                                    name="description"
                                    placeholder="description"
                                    value={values.description}
                                    onChange={handleInputChange('description')}
                                />
                            </div>
                        </div>
                    </div>
                    <div className="PlanConatainer">
                        <label className="SmallTitle">Plan</label>
                        <div className="SelectBox">
                            <PlanSelectBox
                                planID={values.plan_id}
                                onClick={(prop, value) => {
                                    handleInputChange(prop)({ target: { value: value } });
                                }}
                            />
                        </div>
                        <div className="DatePicker">
                            <DatePicker
                                placeholderText="From"
                                selected={values.time_from}
                                onChange={date => setValues({ ...values, time_from: date })}
                            />
                            <label className="SmallTitle"> ~ </label>
                            <DatePicker
                                placeholderText="To"
                                selected={values.time_to}
                                onChange={date => setValues({ ...values, time_to: date })}
                            />
                        </div>
                    </div>
                </div>
                <div className="ThumbnailBox">
                    <img alt="resource-thumbnail" src={thumbnailUrl} />
                    <div>
                        <CameraButton onChange={handleChangeThumbnail} />
                        {values.blob !== null && (
                            <TrashButton color="#FF3B3B" onClick={handleThumbnailRemove} />
                        )}
                    </div>
                </div>
            </div>
        );
    };

    const renderAction = (
        <div className="AddModalButtonFrame">
            <ButtonBaseFrame
                title="Add"
                isOutlined={true}
                isLoading={false}
                onClick={() => {
                    onAddCompany(values);
                    initValues();
                }}
                baseColor="#3E7BFA"
                width="1rem"
                height="30px"
                fontSize="0.8rem"
            />
        </div>
    );
    return (
        <>
            <BaseFrameModal
                isClose={true}
                onClick={onClose}
                icon={null}
                title="Add Company"
                contents={renderContent()}
                action={renderAction}
                isOpen={isOpen}
                width="45.25rem"
                height="25rem"
            />
        </>
    );
};

export default AddCompanyModal;
