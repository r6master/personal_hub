import * as React from 'react';
import '../../../Style/Spaces.css';
import * as types from '../../../type';
import ChevronDownIcon from '../../../../Common/Icon/ChevronDown';
import axios from 'axios';
import { checkTokenExpire } from '../../../../../utils/auth';
import ContentIcon from '../../../../Common/ETC/ContentIcon';

const BundleViewer = props => {
    const { content, onNotificationOpen, spaceID, isControl } = props;
    const [values, setValues] = React.useState([]);
    const [openDescription, setOpenDescription] = React.useState({});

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
                                    // onClick={() => {
                                    //     setOpenDescription({
                                    //         id: element.id,
                                    //         isOpen:
                                    //             openDescription.id === element.id
                                    //                 ? !openDescription.isOpen
                                    //                 : true,
                                    //     });
                                    // }}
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
                                            <div className="Icon">
                                                <ContentIcon type={element.type} size={38} />
                                            </div>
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
                {isControl && (
                    <div className="OpenTool">
                        <button
                            className="AllOpenButton ButtonText"
                            onClick={() => {
                                handleOpenContent(
                                    content.data['sub-resources']
                                        .filter(
                                            a =>
                                                a.type !== types.AR_CAM_TOOL &&
                                                a.type !== types.MODEL_TOOL,
                                        )
                                        .map(b => b.id),
                                );
                                setValues([]);
                            }}
                        >
                            Open All
                        </button>
                        <button
                            className="OpenButton ButtonText"
                            onClick={() => {
                                handleOpenContent(values);
                                setValues([]);
                            }}
                        >
                            Open Selected
                        </button>
                    </div>
                )}
            </div>
        </>
    );
};

export default BundleViewer;
