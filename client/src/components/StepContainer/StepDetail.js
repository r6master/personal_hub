import React, { Component, createRef } from 'react';
import { connect } from 'react-redux';
import { Button, Form, Icon, Input, InputNumber, Row } from 'antd';
import TextField from '@material-ui/core/TextField';
import Attach from '../Attach';
import AttachModal from '../Modals/AttachModal';
import FileUploader from '../FileUploader';
import TaskDetail from './TaskDetail';
import Toolbar from '../Toolbar';
import {
    addStep,
    addTask,
    addStepAttach,
    addStepAttachFromServer,
    addGuideToStep,
    changeStepAttachTitle,
    changeStepInput,
    deleteAllStepAttach,
    deleteStep,
    deleteStepAttach,
    selectStep,
    selectTask,
    selectToolbar,
} from '../../actions';
import { getSelectedStepState } from '../../selectors';
import styles from './StepContainer.module.css';

const { TextArea } = Input;

class StepDetail extends Component {
    constructor(props) {
        super(props);
        this.state = {
            previewModalVisible: false,
            previewType: null,
            previewUrl: null,
        };
        this.onSetPreviewModalVisibility = this.onSetPreviewModalVisibility.bind(this);
        this.handleDetailClick = this.handleDetailClick.bind(this);
        this.handleInputChange = this.handleInputChange.bind(this);
        this.stepRef = createRef();
    }

    componentDidMount() {
        console.log(this.props.step);
        this.onScrollToStep();
    }

    componentDidUpdate() {
        this.onScrollToStep();
    }

    // 선택된 스텝으로 스크롤 자동 이동
    onScrollToStep() {
        if (
            this.stepRef.current &&
            this.props.selected_toolbar === `list-step-${this.props.selected_step.sequence}`
        ) {
            this.stepRef.current.scrollIntoView({ behavior: 'smooth' });
        }
    }

    onScrollToNewTask() {
        const activeTask = document.getElementById('active-task-detail');
        activeTask.scrollIntoView({ behavior: 'smooth' });
    }

    onSetPreviewModalVisibility(value) {
        this.setState({ previewModalVisible: value });
    }

    handleDetailClick() {
        this.props.selectStep(this.props.selected_step.sequence, this.props.selected_step.index);
        this.props.selectTask(this.props.selected_step.sequence, '', '');
        this.props.selectToolbar(`detail-step-${this.props.selected_step.sequence}`);
    }

    handleInputChange(e) {
        this.props.changeStepInput(
            e.target.name,
            e.target.value,
            this.props.selected_step.sequence,
        );
    }

    renderAttaches(data) {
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
                        onClick={() =>
                            this.props.deleteStepAttach(uid, this.props.selected_step.sequence)
                        }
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
                        this.props.changeStepAttachTitle({
                            uid,
                            sequence: this.props.selected_step.sequence,
                            title: e.target.value,
                        })
                    }
                />
            </Attach>
        ));
    }

    renderTaskDetail() {
        return this.props.step.tasks.map(
            (
                {
                    actions,
                    attaches,
                    description,
                    has_attachments,
                    is_mandatory,
                    sequence,
                    title,
                    type,
                },
                index,
            ) => (
                <TaskDetail
                    actions={actions}
                    attaches={attaches}
                    description={description}
                    hasAttachments={has_attachments}
                    isMandatory={is_mandatory}
                    isReport={this.props.isReport}
                    key={sequence}
                    stepIndex={this.props.selected_step.index}
                    stepSequence={this.props.selected_step.sequence}
                    tasks={this.props.step.tasks}
                    taskIndex={index}
                    taskSequence={sequence}
                    taskType={type}
                    title={title}
                />
            ),
        );
    }

    renderExpectedTime() {
        return (
            <Form.Item label="Expected Time (min)">
                <InputNumber
                    disabled={this.props.guide_mode === 'VIEW' && !this.props.is_modifying}
                    min={0}
                    max={1000}
                    onChange={value =>
                        this.props.changeStepInput(
                            'expected_time',
                            value,
                            this.props.selected_step.sequence,
                        )
                    }
                    onFocus={e => e.target.select()}
                    value={this.props.step.expected_time}
                />
                {(this.props.guide_mode === 'CREATE' ||
                    (this.props.guide_mode === 'VIEW' && this.props.is_modifying)) && (
                    <Button
                        ghost
                        className={styles.CancelBtn}
                        icon="close"
                        shape="circle"
                        size="small"
                        type="danger"
                        onClick={() => {
                            this.props.changeStepInput(
                                'has_expected_time',
                                false,
                                this.props.selected_step.sequence,
                            );
                            this.props.changeStepInput(
                                'expected_time',
                                null,
                                this.props.selected_step.sequence,
                            );
                        }}
                    />
                )}
            </Form.Item>
        );
    }

    renderUpload() {
        return (
            <Form.Item label="Attachment">
                <div className={styles.FileUploaderContainer}>
                    <FileUploader
                        className="step-attachments"
                        onLocalAttach={({ file }) =>
                            this.props.addStepAttach(file, this.props.selected_step.sequence)
                        }
                        onServerAttach={file =>
                            this.props.addStepAttachFromServer(
                                file,
                                this.props.selected_step.sequence,
                            )
                        }
                        onGuideAttach={guide =>
                            this.props.addGuideToStep(guide, this.props.selected_step.sequence)
                        }
                        onRemove={file =>
                            this.props.deleteStepAttach(file.uid, this.props.selected_step.sequence)
                        }
                    />
                    {(this.props.guide_mode === 'CREATE' || this.props.is_modifying) && (
                        <Button
                            ghost
                            className={styles.CancelAttachBtn}
                            icon="close"
                            shape="circle"
                            size="small"
                            type="danger"
                            onClick={() => {
                                this.props.changeStepInput(
                                    'has_attachments',
                                    false,
                                    this.props.selected_step.sequence,
                                );
                                this.props.deleteAllStepAttach(this.props.selected_step.sequence);
                            }}
                        />
                    )}
                </div>
                <Row className={styles.AttachRow} type="flex">
                    {this.renderAttaches(this.props.step.attaches)}
                </Row>
            </Form.Item>
        );
    }

    renderToolbar() {
        const tools = [
            {
                description: 'Add Step',
                disabled: false,
                url: '/icon/plus.png',
                onClick: async () => {
                    await this.props.addStep(this.props.selected_step.index);
                    await this.props.selectStep(
                        this.props.selected_step.sequence + 1,
                        this.props.selected_step.index + 1,
                    );
                    await this.props.selectTask(this.props.selected_step.sequence + 1, '', '');
                    await this.props.selectToolbar(
                        `detail-step-${this.props.selected_step.sequence + 1}`,
                    );
                },
            },
            {
                description: 'Remove Step',
                disabled: this.props.length === 1 ? true : false,
                url: '/icon/minus.png',
                onClick: async () => {
                    await this.props.deleteStep(this.props.selected_step.sequence - 1);
                    await this.props.selectStep('', '');
                    await this.props.selectTask('', '', '');
                    await this.props.selectToolbar('');
                },
            },
            {
                description: 'Add Expected Time',
                disabled: this.props.step.has_expected_time || this.props.step.expected_time > 0,
                url: '/icon/clock.png',
                onClick: () =>
                    this.props.changeStepInput(
                        'has_expected_time',
                        true,
                        this.props.selected_step.sequence,
                    ),
            },
            {
                description: 'Add Attachment',
                disabled: this.props.step.has_attachments || this.props.step.attaches.length > 0,
                url: '/icon/paper-clip.png',
                onClick: () =>
                    this.props.changeStepInput(
                        'has_attachments',
                        true,
                        this.props.selected_step.sequence,
                    ),
            },
            {
                description: 'Add Task',
                url: '/icon/cluster.png',
                onClick: async () => {
                    await this.props.addTask(
                        this.props.selected_step.sequence,
                        this.props.step.tasks.length,
                    );
                    await this.props.selectTask(
                        this.props.selected_step.sequence,
                        this.props.step.tasks.length,
                        this.props.step.tasks.length,
                    );
                    this.onScrollToNewTask();
                },
            },
        ];
        return <Toolbar tools={tools} />;
    }

    render() {
        if (this.props.step) {
            return (
                <div ref={this.stepRef}>
                    <div
                        className={`${styles.StepDetail} ${
                            this.props.selected_step.sequence ? styles.ActiveStepDetail : ''
                        }`}
                        onClick={this.handleDetailClick}
                    >
                        <Form.Item label="Title" required>
                            <TextArea
                                autoSize
                                disabled={
                                    this.props.guide_mode === 'VIEW' && !this.props.is_modifying
                                }
                                name="title"
                                onChange={this.handleInputChange}
                                value={this.props.step.title}
                            />
                        </Form.Item>
                        <Form.Item label="Description">
                            <TextArea
                                autoSize
                                disabled={
                                    this.props.guide_mode === 'VIEW' && !this.props.is_modifying
                                }
                                name="description"
                                onChange={this.handleInputChange}
                                value={this.props.step.description}
                            />
                        </Form.Item>
                        {(this.props.step.has_expected_time ||
                            this.props.step.expected_time > 0 ||
                            this.props.step.expected_time !== null) &&
                            this.renderExpectedTime()}
                        {(this.props.step.has_attachments || this.props.step.attaches.length > 0) &&
                            this.renderUpload()}
                        {this.renderTaskDetail()}
                    </div>
                    {this.props.selected_toolbar ===
                        `detail-step-${this.props.selected_step.sequence}` &&
                        (this.props.guide_mode === 'CREATE' || this.props.is_modifying) &&
                        this.renderToolbar()}
                    <AttachModal
                        handleOnCancel={() => this.onSetPreviewModalVisibility(false)}
                        isVisible={this.state.previewModalVisible}
                        type={this.state.previewType}
                        url={this.state.previewUrl}
                    />
                </div>
            );
        }

        return null;
    }
}

function mapStateToProps(state) {
    return {
        guide_mode: state.guide_mode,
        is_modifying: state.is_modifying,
        selected_step: state.selected_step,
        selected_toolbar: state.selected_toolbar,
        step: getSelectedStepState(state),
    };
}

export default connect(mapStateToProps, {
    addStep,
    addTask,
    addStepAttach,
    addStepAttachFromServer,
    addGuideToStep,
    changeStepAttachTitle,
    changeStepInput,
    deleteAllStepAttach,
    deleteStep,
    deleteStepAttach,
    selectStep,
    selectTask,
    selectToolbar,
})(StepDetail);
