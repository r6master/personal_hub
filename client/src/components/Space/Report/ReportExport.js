import React from 'react';
import {
    Page,
    Text,
    View,
    Document,
    Image,
    StyleSheet,
    PDFDownloadLink,
} from '@react-pdf/renderer';
import ErrorBoundary from '../../ErrorBoundary';
import { convertTimestampToLocalString } from '../../../utils/formatTime';
import { grey } from '@material-ui/core/colors';
import { BLACK } from '../../Common/Style/ColorType';
// import '../Style/Report.css';

const styles = StyleSheet.create({
    page: {
        backgroundColor: '#FFFFFF'
    },
    section: {
        margin: 10,
        padding: 10,
        flexGrow: 1
    },
    title: {
        fontSize: 15
    },
    summary: {
        fontSize: 10,
        color: '#4c4c4c'
    },
    contents: {
        fontSize: 10,
        color: '#4c4c4c'
    },
    note: {
        fontSize: 10,
        color: '#000000',
        margin: 10
    },
    image: {
        width: '50%',
        height: '50%'
    }
});

// PDF를 동적으로 생성하는 컴포넌트
const MyDynamicDocument = ({ exportOptions,
    spaceInfo,
    creator,
    userInfo,
    contents,
    noteItems 
}) => {
    //헤더
    const title = `${spaceInfo.title} Report`;
    const attendees = Object.keys(userInfo).map(uid=>userInfo[uid]);
    
    return (    
        <Document title={title} author={creator}>
            <Page size="A4" style={styles.page}>
                <View style={styles.title}>
                    <Text>{title}</Text>
                </View>
                <View style={styles.summary}>
                    <View>
                        <Text>Space Created: </Text>
                        <Text>{convertTimestampToLocalString(new Date())}</Text>
                    </View>
                    <View>
                        <Text>Report Generated: </Text>
                        <Text>{convertTimestampToLocalString(spaceInfo.time_created)}</Text>
                        <Text>by {creator.email}</Text>
                        <Text>({creator.first_name +' '+ creator.last_name})</Text>
                    </View>
                    <View>
                        <Text>Attendees: </Text>
                        {attendees.map((attendee)=>(
                            <View>
                                <Text>{attendee.info.email}</Text>
                                <Text>({attendee.info.first_name +' '+ attendee.info.last_name})</Text>
                            </View>
                        ))}
                    </View>
                </View>
                <View style={styles.contents}>
                    {contents.map((content)=>(
                         <View>
                            <Text>{content.info.type}</Text>
                            <Text>{content.info.title}</Text>
                         </View>
                    ))}
                </View>
                {noteItems.map((item, index) => (
                    <View style={styles.note}>
                        <Text>
                            {index+1} {item.title}
                        </Text>
                        <Image src={item.url} className="image" />
                        <Text>
                            {item.description}
                        </Text>
                    </View>
                ))}
            </Page>
        </Document>
  
)};

// PDF를 새 창에 열기 위한 컴포넌트
const ReportExport = props => {
    const { spaceInfo, contents, userInfo, creator, data, exportOptions } = props;

    const fileName = spaceInfo.title + '-report.pdf';

    return (
        <ErrorBoundary>
            <PDFDownloadLink
                document={<MyDynamicDocument 
                    exportOptions={exportOptions}
                    spaceInfo={spaceInfo}
                    creator={creator}
                    userInfo={userInfo}
                    contents={contents}
                    noteItems={data} />}
                fileName={fileName}
            >
                {({ blob, url, loading, error }) => (loading ? 'Loading...' : 'Report')}
            </PDFDownloadLink>
        </ErrorBoundary>
    );
};

export default ReportExport;
