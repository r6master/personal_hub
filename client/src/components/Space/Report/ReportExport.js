import React, { useMemo } from 'react';
import {
    Page,
    Text,
    View,
    Document,
    Image,
    StyleSheet,
    PDFDownloadLink,
    Font,
} from '@react-pdf/renderer';
import ErrorBoundary from '../../ErrorBoundary';
import { convertTimestampToLocalString } from '../../../utils/formatTime';
import * as types from '../type';
import ReactPdfIcon from './ReactPdfIcon';

import NotoSansKRRegularMac from '../../../library/fonts/NotoSansKRRegularMac.ttf';

const styles = StyleSheet.create({
    page: {
        // FIXME: custom font 인식문제(custom font가 적용된 text는 검색이 안됨)
        fontFamily: 'Noto Sans KR',
        fontWeight: 'normal',
        color: '#000000',
        backgroundColor: '#FFFFFF',
        padding: '32px',
    },
    titleBox: {
        marginTop: '10px',
        marginBottom: '15px',
    },
    summaryBox: {
        border: '1px solid black',
        padding: '5px',
    },
    contentBox: {
        border: '1px solid black',
        padding: '8px',
    },
    noteDetailBox: {
        display: 'flex',
        flexDirection: 'column',
        gap: '8px',
        lineHeight: '1.5',
        marginBottom: '16px',
    },
    image: {
        width: '50%',
        height: 'auto',
    },
    flexRow: {
        flexDirection: 'row',
        padding: '5px',
        lineHeight: '1px',
    },
    flexRowAttendee: {
        flexDirection: 'row',
        lineHeight: '1px',
    },
    author: {
        flexDirection: 'row',
        marginLeft: '5px',
    },
    hr: {
        width: '100%',
        height: '1px',
        backgroundColor: 'grey',
        margin: '8px 0',
    },
    title: {
        fontSize: '16px',
        marginBottom: '18px',
        fontWeight: 'bold',
    },
    subTitle: {
        fontSize: '14px',
        fontWeight: 'bold',
        marginTop: '10px',
        marginBottom: '10px',
    },
    subTitleGrey: {
        fontSize: '14px',
        fontWeight: 'bold',
        color: 'rgb(128, 128, 128)',
    },
    text: {
        fontSize: '11px',
        fontWeight: 'normal',
        color: '#000000',
    },
    textBold: {
        fontSize: '11px',
        fontWeight: 'bold',
        color: '#000000',
    },
    textGrey: {
        fontSize: '11px',
        fontWeight: 'bold',
        color: 'rgb(128, 128, 128)',
    },
    textGreyBold: {
        fontSize: '11px',
        fontWeight: 'normal',
        color: 'rgb(128, 128, 128)',
    },
    textMinor: {
        fontSize: '9px',
        fontWeight: 'normal',
        color: '#000000',
    },
    textMinorGray: {
        fontSize: '9px',
        fontWeight: 'normal',
        color: 'rgb(128, 128, 128)',
    },
    textMinorBold: {
        fontSize: '9px',
        fontWeight: 'bold',
        color: '#000000',
    },
});

// PDF를 동적으로 생성하는 컴포넌트
const MyDynamicDocument = props => {
    const {
        exportOptions,
        spaceInfo,
        creator,
        userInfo,
        contents,
        noteItems,
    } = props;

    React.useEffect(() => {
        console.log('MyDynamicDocument mounted');
    }, []);

    //헤더
    const title = `${spaceInfo.title} Report`;
    const attendees = Object.keys(userInfo).map(uid => userInfo[uid]);

    Font.register({
        family: 'Noto Sans KR',
        fonts: [
            { src: NotoSansKRRegularMac, fontWeight: 'normal' },
            // { src: nanumGothicBold, fontWeight: 'bold' },
            // { src: nanumGothicLight, fontWeight: 'light' },
        ],
    });

    return (
        <Document title={title} author={creator}>
            <Page size="A4" style={styles.page}>
                <View style={[styles.titleBox, styles.title]}>
                    <Text>{title}</Text>
                </View>
                <View style={[styles.summaryBox, styles.textMinor]}>
                    {exportOptions.createTime ? (
                        <View style={styles.flexRow}>
                            <Text style={styles.textMinorBold}>Space Created: </Text>
                            <Text>{convertTimestampToLocalString(new Date())}</Text>
                        </View>
                    ) : null}
                    <View style={styles.flexRow}>
                        <Text style={styles.textMinorBold}>Report Generated: </Text>
                        <Text>{convertTimestampToLocalString(spaceInfo.time_created)}</Text>
                        <View style={styles.author}>
                            <Text>by {creator.email}</Text>
                            <Text>({creator.first_name + ' ' + creator.last_name})</Text>
                        </View>
                    </View>
                    {exportOptions.attendees ? (
                        <View style={styles.flexRow}>
                            <Text style={styles.textMinorBold}>Attendees: </Text>
                            <View>
                                {attendees.map(attendee => (
                                    <View style={styles.flexRowAttendee} key={attendee.info.email}>
                                        <Text>{attendee.info.email}</Text>
                                        <Text>
                                            (
                                            {attendee.info.first_name +
                                                ' ' +
                                                attendee.info.last_name}
                                            )
                                        </Text>
                                    </View>
                                ))}
                            </View>
                        </View>
                    ) : null}
                </View>
                {/* Contents 목록 */}
                {exportOptions.contents ? (
                    <View>
                        <Text style={styles.subTitle}>Contents</Text>
                        <View style={styles.contentBox}>
                            {contents.map(content => (
                                <View
                                    key={content.info.id}
                                    style={[styles.flexRow, styles.textMinor]}
                                >
                                    <ReactPdfIcon contentType={content.info.type} />
                                    <Text>{types.CONTENT_TITLE(content)}</Text>
                                </View>
                            ))}
                        </View>
                    </View>
                ) : null}
                <View style={styles.hr}></View>
                <Text style={styles.subTitle}>Notes</Text>
                {noteItems.map((item, index) => {
                    // 에러 핸들링: item이 유효한 객체인지 확인
                    if (!item || typeof item !== 'object' || !item.id || !item.create_by) {
                        return null; // 유효하지 않은 항목은 무시
                    }

                    return (
                        <View key={item.id}>
                            <Text style={styles.textGreyBold}>{`#${index + 1} out of ${
                                noteItems.length
                            }`}</Text>
                            <View style={[styles.noteDetailBox, styles.text]}>
                                {item.url ? (
                                    <Image style={styles.image} src={item.url} className="image" />
                                ) : (
                                    <Text style={styles.textMinorGray}>No image available</Text>
                                )}

                                <View>
                                    <Text style={styles.textMinorGray}>
                                        {convertTimestampToLocalString(item.time_created)}{' '}
                                        {`by ${item.create_by.first_name} ${item.create_by.last_name}`}
                                    </Text>
                                    <Text style={styles.textBold}>
                                        {item.title ? item.title : 'N/A'}
                                    </Text>
                                    <Text>{item.description ? item.description : 'N/A'}</Text>
                                </View>
                            </View>
                        </View>
                    );
                })}
            </Page>
        </Document>
    );
};

// PDF를 새 창에 열기 위한 컴포넌트
const ReportExport = props => {
    const {
        onReportExport,
        spaceInfo,
        contents,
        userInfo,
        creator,
        exportingNotes,
        exportOptions,
    } = props;

    const [isInit, setIsInit] = React.useState(null);

    React.useEffect(() => {
        console.log('Report mounted');
    }, []);

    const fileName = spaceInfo.title + '-report.pdf';

    // useMemo를 사용하여 MyDynamicDocument 컴포넌트를 메모이제이션
    const memoizedDocument = useMemo(() => (
        <MyDynamicDocument
            exportOptions={exportOptions}
            spaceInfo={spaceInfo}
            creator={creator}
            userInfo={userInfo}
            contents={contents}
            noteItems={exportingNotes}
        />
    ), [exportOptions, spaceInfo, creator, userInfo, contents, exportingNotes]);


    return (
        <ErrorBoundary>
            <PDFDownloadLink
                className="LargeButton BlueFilled"
                document={memoizedDocument}
                fileName={fileName}
                onClick={onReportExport}
            >
                {({ blob, url, loading, error }) => {
                    if(loading && isInit === null) {
                        setIsInit(false);
                    } else if(loading === false && isInit === false) {
                        setIsInit(true);
                    }
                    return isInit ? 'Export' : 'Loading';
                }}
            </PDFDownloadLink>
        </ErrorBoundary>
    );
}

export default React.memo(ReportExport);
