import React, { Component } from 'react';
import { connect } from 'react-redux';
import { Card, Form, Input, Icon, Row } from 'antd';
import TextField from '@material-ui/core/TextField';
import FileUploader from '../../FileUploader';
import Attach from '../../Attach';
import {
    addGuideAttach,
    addGuideAttachFromServer,
    changeGuideAttachTitle,
    changeGuideInput,
    deleteGuideAttach,
} from '../../../actions';
import styles from '../Style/Guide.module.css';

const { TextArea } = Input;

class Summary extends Component {
    constructor(props) {
        super(props);
        this.handleGuideInputChange = this.handleGuideInputChange.bind(this);
        this.handleLocalAttach = this.handleLocalAttach.bind(this);
        this.handleServerAttach = this.handleServerAttach.bind(this);
        this.handleAttachRemove = this.handleAttachRemove.bind(this);
    }

    handleGuideInputChange(e) {
        this.props.changeGuideInput(e.target.value, e.target.name);
    }

    handleLocalAttach({ file }) {
        this.props.addGuideAttach(file);
    }

    handleServerAttach(file) {
        this.props.addGuideAttachFromServer(file);
    }

    handleAttachRemove({ uid }) {
        this.props.deleteGuideAttach(uid);
    }

    renderAttaches(data, onClick) {
        return data.map(({ name, thumbnail_url, title, type, uid, url }) => (
            <Attach
                key={uid}
                thumbnail_url={thumbnail_url}
                title={title || name}
                type={type}
                url={url}
            >
                {(this.props.guide_mode === 'CREATE' || this.props.is_modifying) && (
                    <Icon
                        className={styles.AttachRemoveIcon}
                        type="close"
                        onClick={() => onClick(uid)}
                    />
                )}
                <TextField
                    value={title}
                    InputProps={{
                        disableUnderline: true,
                        readOnly:
                            this.props.guide_mode === 'CREATE' || this.props.is_modifying
                                ? false
                                : true,
                    }}
                    onChange={e =>
                        this.props.changeGuideAttachTitle({
                            uid,
                            title: e.target.value,
                        })
                    }
                />
            </Attach>
        ));
    }

    renderEstimatedTime(time) {
        if (this.props.guide_mode === 'CREATE') {
            return (
                <Form.Item className={styles.FormItem} label="Estimated Time">
                    {time || 0} min
                </Form.Item>
            );
        }

        if (this.props.guide_mode === 'VIEW' && time > 0) {
            return (
                <Form.Item className={styles.FormItem} label="Estimated Time">
                    {time} min
                </Form.Item>
            );
        }

        return null;
    }

    render() {
        return (
            <Card
                className={styles.SummaryCard}
                size="small"
                title={
                    <div>
                        <Icon type="project" /> Summary
                    </div>
                }
            >
                <Form.Item label="Title" required>
                    <TextArea
                        autoSize
                        className={styles.Input}
                        disabled={this.props.guide_mode === 'VIEW' && !this.props.is_modifying}
                        name="title"
                        onChange={this.handleGuideInputChange}
                        value={this.props.title}
                    />
                </Form.Item>
                <Form.Item label="Description">
                    <TextArea
                        autoSize
                        className={styles.Input}
                        disabled={this.props.guide_mode === 'VIEW' && !this.props.is_modifying}
                        name="description"
                        onChange={this.handleGuideInputChange}
                        value={this.props.description}
                    />
                </Form.Item>
                {this.renderEstimatedTime(this.props.guide_time)}
                <Form.Item label="Attachment">
                    <FileUploader
                        className=""
                        onLocalAttach={this.handleLocalAttach}
                        onServerAttach={this.handleServerAttach}
                        onRemove={this.handleAttachRemove}
                    />
                    <Row className={styles.AttachRow} type="flex">
                        {this.renderAttaches(this.props.attaches, this.props.deleteGuideAttach)}
                    </Row>
                </Form.Item>
            </Card>
        );
    }
}

function mapStateToProps({ guide, guide_mode, is_modifying }) {
    return {
        guide_mode,
        is_modifying,
        attaches: guide.data.attaches,
        description: guide.data.description,
        guide_time: guide.data.steps.reduce((acc, curr) => acc + curr.expected_time, 0),
        title: guide.data.title,
    };
}

export default connect(mapStateToProps, {
    addGuideAttach,
    addGuideAttachFromServer,
    changeGuideAttachTitle,
    changeGuideInput,
    deleteGuideAttach,
})(Summary);
