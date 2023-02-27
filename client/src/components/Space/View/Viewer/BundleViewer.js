import * as React from 'react';
import '../../Style/Space.css';
import * as types from '../../type';
import ChevronDownIcon from '../../../Common/Icon/ChevronDown';
import ContentIcon from '../../../Common/ETC/ContentIcon';
import { openContent } from '../../socket';
import { useSelector } from 'react-redux';

const BundleViewer = props => {
    const { spaceID, isControl } = props;
    const [values, setValues] = React.useState([]);
    const [openDescription, setOpenDescription] = React.useState({});
    const contents = useSelector(state => state.spaces.space.contents);
    const currentContent = React.useRef({});

    React.useEffect(() => {
        const content = contents.find(element => element.activate);
        currentContent.current = content;
    }, [contents]);

    const handleOpenContent = contents => {
        contents.map(async element => {
            openContent(spaceID, element);
        });
    };

    return (
        <>
            {currentContent.current !== {} && (
                <div className="BundleViewer">
                    <div className="Viewer">
                        <div className="TitleBox">
                            <label className="Title">{currentContent.current.title}</label>
                            <label className="Body2 Name">{`${currentContent.current.first_name} ${currentContent.current.last_name}`}</label>
                        </div>
                        <label className="Body2 Title">Contents</label>
                        <div className="BoxContainer">
                            {currentContent.current && currentContent.current.data && currentContent.current.data['sub-resources'].map(element => {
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
                                                    <label className="Body1 Name">
                                                        {element.name}
                                                    </label>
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
                    </div>
                    {isControl && (
                        <div className="OpenTool">
                            <button
                                className="AllOpenButton ButtonText"
                                onClick={() => {
                                    handleOpenContent(
                                        currentContent.current.data['sub-resources']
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
            )}
        </>
    );
};

export default BundleViewer;
