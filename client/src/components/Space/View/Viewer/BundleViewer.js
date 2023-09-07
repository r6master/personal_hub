import * as React from 'react';
import '../../Style/Space.css';
import * as types from '../../type';
import ChevronDownIcon from '../../../Common/Icon/ChevronDown';
import ContentIcon from '../../../Common/ETC/ContentIcon';
import { notifyOpenContent, notifyOpenContents } from '../../socket';
import { useDispatch } from 'react-redux';

const BundleViewer = props => {
    const dispatch = useDispatch();
    const { content, spaceID, isControl, targetWindow } = props;
    const [values, setValues] = React.useState([]);
    const [openDescription, setOpenDescription] = React.useState({});

    const handleOpenContent = contentIDs => {
        const contents = contentIDs.map(contentID=>{
            return {content_id: contentID, option: null}
        })
        
        //번들용 멀티 컨텐트 오픈 요청
        notifyOpenContents(targetWindow, contents);
    };

    return (
        <>
            <div className="BundleViewer">
                <div className="Viewer">
                    <div className="BundleContainer">
                        <div className="TitleBox">
                            <div className="TitleIcon">
                                <ContentIcon type={'bundle'} size={32} />
                            </div>
                            <div className="TitleDescription">
                                <label className="Body1">{content.info.title}</label>
                                <label className="Caption1 Name">{`${content.open_by.first_name} ${content.open_by.last_name}`}</label>
                            </div>
                        </div>

                        <div className="BoxContainer">
                            {content.sub_contents &&
                                content.sub_contents.map(element => {
                                    return (
                                        <div key={element.id} className="Box">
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
                                                        onChange={() => {
                                                            values.includes(element.id)
                                                                ? setValues(
                                                                      values.filter(
                                                                          item =>
                                                                              item !== element.id,
                                                                      ),
                                                                  )
                                                                : setValues([
                                                                      ...values,
                                                                      element.id,
                                                                  ]);
                                                        }}
                                                    />
                                                    <label for={'check' + element.id}></label>
                                                    <div className="Icon">
                                                        <ContentIcon
                                                            type={element.type}
                                                            size={38}
                                                        />
                                                    </div>
                                                    <div
                                                        className="InfoBox"
                                                        onDoubleClick={() => {
                                                            notifyOpenContent(targetWindow, element.id);
                                                        }}
                                                    >
                                                        <label className="Body1 Name">
                                                            {element.name}
                                                        </label>
                                                        <label className="Caption1 Size">
                                                            {element.info.size &&
                                                                `${(
                                                                    element.info.size * 0.001
                                                                ).toFixed(2)} KB`}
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
                                            {openDescription.id === element.id &&
                                                openDescription.isOpen && (
                                                    <>
                                                        <label className="Body2 Title">
                                                            Description
                                                        </label>
                                                        <div className="InputText Description">
                                                            {element.description}
                                                        </div>
                                                    </>
                                                )}
                                        </div>
                                    );
                                })}
                        </div>
                        <div className="BundleButtons">
                            {isControl && (
                                <>
                                    <button
                                        className="AllOpenButton ButtonText3"
                                        onClick={() => {
                                            handleOpenContent(
                                                content.sub_contents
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
                                        className="OpenButton ButtonText3"
                                        disabled={values.length === 0 ? true : false}
                                        onClick={() => {
                                            handleOpenContent(values);
                                            setValues([]);
                                        }}
                                    >
                                        Open Selected
                                    </button>
                                </>
                            )}
                        </div>
                    </div>
                </div>
            </div>
        </>
    );
};

export default BundleViewer;
