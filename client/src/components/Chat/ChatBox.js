import * as React from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { readChat } from '../../actions';
import './Chat.css';
import UserAvatar from '../Common/Info/UserAvatar';
import { formatTimePast } from '../../utils/formatTime';
import { extractMarkdown, extractDraftJS } from '../../utils/formatText';
import { languageCodeToLanguage } from '../../utils/formatLanguage';
import SelectBaseFrame from '../Common/SelectBox/BaseFrameV2';
import { languageList } from '../../constants/dropDownMenuItem';
import { useTranslation } from '../../utils/CustomHooks/useTranslation';

const compareProps = (prev, next) => {
    return (
        prev.isSelfMessage === next.isSelfMessage &&
        prev.enableTranslation === next.enableTranslation &&
        prev.data.message === next.data.message &&
        prev.data.id === next.data.id
    );
};

const ChatBox = ({ data, isSelfMessage, enableTranslation, findLanguageName }) => {
    const { id, format, sender, message, timestamp } = data;
    const dispatch = useDispatch();
    const currentUserLang = useSelector(state => state.current_user.data.transcript_lang);
    const [formatTexts, setFormatTexts] = React.useState([]);
    const [formatLinks, setFormatLinks] = React.useState({});
    const { translatedTexts, handleTranslate, handleSelectSourceLanguage, handleSelectTargetLanguage,resetTranslatedTexts } = useTranslation();

    React.useEffect(()=>{
        if(!enableTranslation){
            resetTranslatedTexts({});
        }
    },[enableTranslation,resetTranslatedTexts])

    React.useEffect(() => {
        if (!message) return;
        if (format === 'MARKDOWN') {
            // markdown 핸들링
            const { texts, links } = extractMarkdown(message);
            if (texts.length > 0) {
                setFormatTexts(texts);
            }
            if (links) {
                setFormatLinks(links);
            }
        } else if (format === 'DRAFTJS') {
            // draftjs 핸들링
            const { texts, links } = extractDraftJS(message);
            if (texts.length > 0) {
                setFormatTexts(texts);
            }
            if (links) {
                setFormatLinks(links);
            }
        } else {
            //일반 텍스트 핸들링
            setFormatTexts([message]);
        }

        //읽음 처리 상태 반영
        dispatch(readChat(id));
    }, []);

    const renderStringWithLinks = text => {
        const regex = /\[\.(\d+)\.\]/g;
        const elements = [];

        text.split(regex).forEach((part, index) => {
            if (index % 2 === 0) {
                // 일반 텍스트
                elements.push(<span key={`${id}-text-${index}`}>{part}</span>);
            } else {
                // 링크 인덱스 추출
                const linkIndex = parseInt(part);
                if (linkIndex >= 0 && formatLinks[linkIndex]) {
                    // 링크 요소 추가
                    elements.push(
                        <a
                            href={`${formatLinks[linkIndex]}`}
                            target="myIframe"
                            key={`${id}-link-${index}`}
                        >
                            {`[${part}]`}
                        </a>,
                    );
                } else {
                    // 링크 인덱스가 배열 범위를 벗어난 경우, 텍스트 그대로 추가
                    elements.push(<span key={`${id}-text-${index}`}>{`[${part}]`}</span>);
                }
            }
        });

        return elements;
    };

    return (
        <div
            key={`${id}-${timestamp}`}
            className={isSelfMessage ? 'ChatBoxRow SelfMessage' : 'ChatBoxRow'}
        >
            {!isSelfMessage && <div className="senderAvatar">{<UserAvatar user={sender} />}</div>}

            <div className={isSelfMessage ? 'ChatBox Self' : 'ChatBox Other'}>
                <div className="UserInfo">
                    {!isSelfMessage && (
                        <label className="UserName">{`${sender.first_name} ${sender.last_name}`}</label>
                    )}
                    <label className="MessageTime">{formatTimePast(timestamp)}</label>
                </div>
                {enableTranslation && (
                    <div onClick={() => handleTranslate({ text: formatTexts[0], textId: id })}>
                        <span
                            className={`Caption1 TranslateBtn`}
                        >{`Translate to ${languageCodeToLanguage(currentUserLang)}`}</span>
                    </div>
                )}
                <div
                    className={isSelfMessage ? 'TextBox Self' : 'TextBox Other'}
                    // style={{ wordBreak: 'break-all' }}
                >
                    {formatTexts.map((string, index) => (
                        <React.Fragment key={`${id}-text-${index}`}>
                            {translatedTexts[id]?.translatedText && (
                                <SelectBaseFrame
                                    item={languageList}
                                    value={findLanguageName(translatedTexts[id]?.sourceLanguage)}
                                    onChange={handleSelectSourceLanguage(id)}
                                    isHideAll={true}
                                    size={'small'}
                                />
                            )}
                            {renderStringWithLinks(string)}
                            {index < formatTexts.length - 1 && <br />}
                        </React.Fragment>
                    ))}
                </div>
                {translatedTexts[id]?.translatedText && (
                    <div
                        className="TranslatedText"
                        style={{ alignItems: isSelfMessage && 'flex-end' }}
                    >
                        <span className="Caption1">{`Translated`}</span>
                        <div className={isSelfMessage ? 'TextBox Self' : 'TextBox Other'}>
                            <SelectBaseFrame
                                item={languageList}
                                value={findLanguageName(translatedTexts[id]?.targetLanguage)}
                                onChange={handleSelectTargetLanguage(id)}
                                isHideAll={true}
                                size={'small'}
                            />
                            {renderStringWithLinks(translatedTexts[id].translatedText)}
                        </div>
                        {}
                    </div>
                )}
            </div>
        </div>
    );
};
export default React.memo(ChatBox, compareProps);
