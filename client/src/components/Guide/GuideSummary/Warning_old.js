// import React, { Component } from 'react';
// import { connect } from 'react-redux';
// import { Card, Form, Icon, Input, Row } from 'antd';
// import TextField from '@material-ui/core/TextField';
// import FileUploader from '../../FileUploader';
// import Attach from '../../Attach';
// import {
//     addWarningAttach,
//     addWarningAttachFromServer,
//     changeWarningAttachTitle,
//     changeWarningInput,
//     deleteWarningAttach,
// } from '../../../actions';
// import styles from '../Style/Guide.module.css';

// const { TextArea } = Input;

// class Warning extends Component {
//     constructor(props) {
//         super(props);
//         this.handleWarningInputChange = this.handleWarningInputChange.bind(this);
//         this.handleLocalAttach = this.handleLocalAttach.bind(this);
//         this.handleServerAttach = this.handleServerAttach.bind(this);
//         this.handleAttachRemove = this.handleAttachRemove.bind(this);
//     }

//     handleWarningInputChange(e) {
//         this.props.changeWarningInput(e.target.value, e.target.name);
//     }

//     handleLocalAttach({ file }) {
//         this.props.addWarningAttach(file);
//     }

//     handleServerAttach(file) {
//         this.props.addWarningAttachFromServer(file);
//     }

//     handleAttachRemove({ uid }) {
//         this.props.deleteWarningAttach(uid);
//     }

//     renderAttaches(data, onClick) {
//         return data?.map(({ name, thumbnail_url, title, type, uid, url }) => (
//             <Attach
//                 key={uid}
//                 thumbnail_url={thumbnail_url}
//                 title={title || name}
//                 type={type}
//                 url={url}
//             >
//                 {(this.props.guide_mode === 'CREATE' || this.props.is_modifying) && (
//                     <Icon
//                         className={styles.AttachRemoveIcon}
//                         type="close"
//                         onClick={() => onClick(uid)}
//                     />
//                 )}
//                 <TextField
//                     value={title}
//                     InputProps={{
//                         disableUnderline: true,
//                         readOnly:
//                             this.props.guide_mode === 'CREATE' || this.props.is_modifying
//                                 ? false
//                                 : true,
//                     }}
//                     onChange={e =>
//                         this.props.changeWarningAttachTitle({
//                             uid,
//                             title: e.target.value,
//                         })
//                     }
//                 />
//             </Attach>
//         ));
//     }

//     render() {
//         return (
//             <Card
//                 className={styles.WarningCard}
//                 size="small"
//                 title={
//                     <div>
//                         <Icon className={styles.WarningIcon} type="warning" /> Warning
//                     </div>
//                 }
//             >
//                 <Form.Item label="Description">
//                     <TextArea
//                         autoSize
//                         className={styles.Input}
//                         disabled={this.props.guide_mode === 'VIEW' && !this.props.is_modifying}
//                         name="description"
//                         onChange={this.handleWarningInputChange}
//                         value={this.props.warning && this.props.warning.description}
//                     />
//                 </Form.Item>
//                 <Form.Item label="Attachment">
//                     <FileUploader
//                         className=""
//                         onLocalAttach={this.handleLocalAttach}
//                         onServerAttach={this.handleServerAttach}
//                         onRemove={this.handleAttachRemove}
//                     />
//                     <Row className={styles.AttachRow} type="flex">
//                         {this.renderAttaches(
//                             this.props.warning?.attaches,
//                             this.props.deleteWarningAttach,
//                         )}
//                     </Row>
//                 </Form.Item>
//             </Card>
//         );
//     }
// }

// function mapStateToProps({ guide, guide_mode, is_modifying }) {
//     return {
//         guide_mode,
//         is_modifying,
//         warning: guide.data.warning,
//     };
// }

// export default connect(mapStateToProps, {
//     addWarningAttach,
//     addWarningAttachFromServer,
//     changeWarningAttachTitle,
//     changeWarningInput,
//     deleteWarningAttach,
// })(Warning);
