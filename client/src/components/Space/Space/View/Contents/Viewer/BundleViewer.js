import * as React from 'react';
import '../../../../Style/Spaces.css';
import { useDispatch, useSelector } from 'react-redux';
import * as types from '../../../type';
import NoContent from '../../../../../Common/Icon/NoContent';
import ImageIcon from '../../../../../Common/Icon/Image';
import Model3DIcon from '../../../../../Common/Icon/Model3D';
import PdfIcon from '../../../../../Common/Icon/Pdf';
import CameraRedIcon from '../../../../../Common/Icon/CameraRed';
import VideoIcon from '../../../../../Common/Icon/Video';
import ZipIcon from '../../../../../Common/Icon/Zip';
import DocumentIcon from '../../../../../Common/Icon/Document';
import ChevronDownIcon from '../../../../../Common/Icon/ChevronDown';
import axios from 'axios';
import { checkTokenExpire } from '../../../../../../utils/auth';

const BundleViewer = props => {
    const { content, onNotificationOpen, spaceID } = props;
    const dispatch = useDispatch();
    const [values, setValues] = React.useState([]);
    const [openDescription, setOpenDescription] = React.useState({});

    const renderContentIcon = content => {
        switch (content.type) {
            case types.MODEL_TOOL:
                return <Model3DIcon size={38} />;
            case types.AR_CAM_TOOL:
                return <CameraRedIcon size={38} />;
            case types.PDF_TOOL:
                return <PdfIcon size={38} />;
            case types.IMAGE_TOOL:
                return <ImageIcon size={38} />;
            case types.VIDEO_TOOL:
                return <VideoIcon size={38} />;
            case 'zip':
                return <ZipIcon size={38} />;
            case types.PROCEDURE_TOOL:
                return <DocumentIcon />;
            default:
                return <NoContent size={38} />;
        }
    };

    const handleOpenContent = contents => {
        contents.map(async element => {
            const request = await axios.post(
                `/api/space_content_open`,
                {
                    space_id: spaceID,
                    resource_id: element,
                },
                await checkTokenExpire(),
            );
            const { is_success } = request.data;

            if (is_success) {
                onNotificationOpen('open content', 'success');
            } else {
                onNotificationOpen('error open content', 'error');
            }
        });
    };

    return (
        <>
            <div className="BundleViewer">
                <div className="Viewer">
                    <div className="TitleBox">
                        <label className="Title">{content.title}</label>
                        <label className="Body2 Name">{`${content.first_name} ${content.last_name}`}</label>
                    </div>
                    <label className="Body2 Title">Contents</label>
                    <div className="BoxContainer">
                        {content.data['sub-resources'].map(element => {
                            return (
                                <div
                                    className="Box"
                                    onClick={() => {
                                        setOpenDescription({
                                            id: element.id,
                                            isOpen:
                                                openDescription.id === element.id
                                                    ? !openDescription.isOpen
                                                    : true,
                                        });
                                    }}
                                >
                                    <div className={'Item'}>
                                        <div className="Left">
                                            <input
                                                type="checkbox"
                                                id={'check' + element.id}
                                                checked={values.includes(element.id)}
                                                disabled={
                                                    element.type === types.AR_CAM_TOOL ||
                                                    element.type === types.MODEL_TOOL
                                                }
                                                onClick={() => {
                                                    values.includes(element.id)
                                                        ? setValues(
                                                              values.filter(
                                                                  item => item !== element.id,
                                                              ),
                                                          )
                                                        : setValues([...values, element.id]);
                                                }}
                                            />
                                            <label for={'check' + element.id}></label>
                                            <div className="Icon">{renderContentIcon(element)}</div>
                                            <div className="InfoBox">
                                                <label className="Body1 Name">{element.name}</label>
                                                <label className="Caption1 Size">
                                                    {element.info.size &&
                                                        `${(element.info.size * 0.001).toFixed(
                                                            2,
                                                        )} KB`}
                                                </label>
                                            </div>
                                        </div>
                                        <div
                                            className={
                                                openDescription.id === element.id &&
                                                openDescription.isOpen
                                                    ? 'DropDownOn'
                                                    : 'DropDownOff'
                                            }
                                        >
                                            <ChevronDownIcon size={16} color="#12273D" />
                                        </div>
                                    </div>
                                    {openDescription.id === element.id && openDescription.isOpen && (
                                        <>
                                            <label className="Body2 Title">Description</label>
                                            <div className="InputText Description">
                                                {element.description}
                                            </div>
                                        </>
                                    )}
                                </div>
                            );
                        })}
                    </div>
                </div>
                <div className="OpenTool">
                    <button
                        className="AllOpenButton ButtonText"
                        onClick={() =>
                            handleOpenContent(
                                content.data['sub-resources'].filter(
                                    a =>
                                        a.type !== types.AR_CAM_TOOL && a.type !== types.MODEL_TOOL,
                                ).map(b=>b.id),
                            )
                        }
                    >
                        Open All
                    </button>
                    <button
                        className="OpenButton ButtonText"
                        onClick={() => handleOpenContent(values)}
                    >
                        Open Selected
                    </button>
                </div>
            </div>
        </>
    );
};

export default BundleViewer;
