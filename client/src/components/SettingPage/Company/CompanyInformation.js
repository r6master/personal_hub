import * as React from 'react';
import ButtonBaseFrame from '../../Common/Button/BaseFrame';
import CameraButton from '../../Common/Button/Camera';
import TrashButton from '../../Common/Button/Trash';
import PlanSelectBox from '../../Common/SelectBox/Plan';
import '../Style/Company.css';
import axios from 'axios';
import { authorizeRequest } from '../../../utils/token';
import { getBase64Async } from '../../../utils/getBase64Async';
import { useSelector } from 'react-redux';
import DatePicker from 'react-datepicker';
import 'react-datepicker/dist/react-datepicker.css';

const CompanyInformation = props => {
    const { company, onFetchCompany, onNotificationOpen } = props;
    const [thumbnailUrl, setThumbnailUrl] = React.useState('/icon/image.png');
    const plans = useSelector(state => state.plans.plans);
    const [isEdit, setIsEdit] = React.useState(false);
    const [isSave, setIsSave] = React.useState(false);
    const [values, setValues] = React.useState({
        company_id: null,
        name: '',
        description: '',
        blob: null,
        plan_id: null,
        time_from: null,
        time_to: null,
        is_logo_changed: false,
    });

    React.useEffect(() => {
        if (company.logo_url) setThumbnailUrl(company.logo_url);
        setValues({
            company_id: company.id,
            is_logo_changed: false,
            name: company.name,
            description: company.description,
            blob: company.logo_url,
            plan_id: company.plan_id,
            time_from: Date.parse(company.time_from),
            time_to: Date.parse(company.time_to),
        });
    }, [company]);

    const handleInputChange = prop => event => {
        setIsSave(true);
        setValues({
            ...values,
            [prop]: event.target.value,
        });
    };

    const handleChangeThumbnail = async event => {
        setIsSave(true);
        setThumbnailUrl(URL.createObjectURL(event.target.files[0]));
        setValues({
            ...values,
            is_logo_changed: true,
            blob: await getBase64Async(event.target.files[0]),
        });
    };

    const handleThumbnailRemove = event => {
        setThumbnailUrl('/icon/image.png');
        setValues({
            ...values,
            is_logo_changed: true,
            blob: null,
        });
        setIsSave(true);
    };

    const handleCancel = () => {
        onFetchCompany(company.id);
        setIsEdit(false);
        setIsSave(false);
    };

    const handleSave = async () => {
        const request = await axios.put(
            '/api/company',
            {
                ...values,
                time_from: new Date(values.time_from).toISOString(),
                time_to: new Date(values.time_to).toISOString(),
            },
            authorizeRequest(),
        );
        const { is_success } = request.data;

        if (is_success) {
            handleCancel();
            onNotificationOpen({
                open: true,
                message: 'Company successfully updated',
                type: 'success',
            });
        } else {
            handleCancel();
            onNotificationOpen({
                open: true,
                message: 'Company could not be modified',
                type: 'error',
            });
        }
    };

    return (
        <div className="CompanyInformationConatiner">
            <div className="CompanyContainer">
                <div className="Content">
                    <div className="InformationConatiner">
                        <label className="H8">Basic Information</label>
                        <div className="Information">
                            <div className="InputBox">
                                <input
                                    disabled={!isEdit}
                                    type="text"
                                    id="name"
                                    name="name"
                                    placeholder="name"
                                    value={values.name}
                                    onChange={handleInputChange('name')}
                                />
                                <input
                                    disabled={!isEdit}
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
                        <label className="H8">Plan</label>
                        <div className="SelectBox">
                            <PlanSelectBox
                                disabled={!isEdit}
                                planID={values.plan_id}
                                onClick={(prop, value) => {
                                    handleInputChange(prop)({ target: { value: value } });
                                }}
                            />
                        </div>
                        <div className="DatePicker">
                            <DatePicker
                                disabled={!isEdit}
                                placeholderText="From"
                                selected={values.time_from}
                                onChange={date => {
                                    return (
                                        setValues({ ...values, time_from: date }), setIsSave(true)
                                    );
                                }}
                            />
                            <label className="H8"> ~ </label>
                            <DatePicker
                                disabled={!isEdit}
                                placeholderText="To"
                                selected={values.time_to}
                                onChange={date => {
                                    return setValues({ ...values, time_to: date }), setIsSave(true);
                                }}
                            />
                        </div>
                    </div>
                </div>
                <div className="ThumbnailBox">
                    <img alt="resource-thumbnail" src={thumbnailUrl} />
                    {isEdit && (
                        <div>
                            <CameraButton onChange={handleChangeThumbnail} />
                            {values.blob !== null && (
                                <TrashButton color="#FF3B3B" onClick={handleThumbnailRemove} />
                            )}
                        </div>
                    )}
                </div>
            </div>
            <div className="ButtonFrame">
                {isEdit && (
                    <ButtonBaseFrame
                        title="Cancel"
                        isOutlined={true}
                        isLoading={false}
                        onClick={handleCancel}
                        baseColor="#979797"
                        width="1rem"
                        height="30px"
                        fontSize="0.8rem"
                    />
                )}
                {!isEdit && (
                    <ButtonBaseFrame
                        title="Edit"
                        isOutlined={true}
                        isLoading={false}
                        onClick={() => {
                            setIsEdit(true);
                        }}
                        baseColor="#3E7BFA"
                        width="1rem"
                        height="30px"
                        fontSize="0.8rem"
                    />
                )}
                {isEdit && (
                    <ButtonBaseFrame
                        isDisabled={!isSave}
                        title="Save"
                        isOutlined={true}
                        isLoading={false}
                        onClick={handleSave}
                        baseColor="#3E7BFA"
                        width="1rem"
                        height="30px"
                        fontSize="0.8rem"
                    />
                )}
            </div>
        </div>
    );
};

export default CompanyInformation;
