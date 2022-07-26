import React, { Component } from 'react';
import { compose } from 'redux';
import { connect } from 'react-redux';
import arrayMove from 'array-move';
import axios from 'axios';
import { Button, Form, Menu, Typography, notification } from 'antd';
import {
    resetGuideData,
    resetGuideGroup,
    selectStep,
    selectTask,
    selectToolbar,
    setGuideMode,
    sortSteps,
} from '../../actions';
import { checkTokenExpire } from '../../utils/auth';
import { getBase64Async } from '../../utils/getBase64Async';
import GuideSummary from './GuideSummary/GuideSummary';
import StepContainer from '../StepContainer';
import styles from './Style/Guide.module.css';

const { Text } = Typography;

const defaultSelectedKeys = ['summary'];

class GuideCreate extends Component {
    constructor(props) {
        super(props);
        this.state = {
            isSubmitting: false,
            selectedMenu: 'summary',
        };
        this.onFormSubmit = this.onFormSubmit.bind(this);
        this.onSortEnd = this.onSortEnd.bind(this);
        this.handleMenuChange = this.handleMenuChange.bind(this);
    }

    componentDidMount() {
        this.props.setGuideMode('CREATE');
    }

    componentWillUnmount() {
        this.props.resetGuideData();
        this.props.resetGuideGroup();
        this.props.selectStep('', '');
        this.props.selectTask('', '', '');
    }

    async onFormSubmit(e) {
        e.preventDefault();
        this.setState({ isSubmitting: true });
        const { id, company_id } = this.props.current_user.data;
        const {
            attaches,
            description,
            privacy_level,
            steps,
            title,
            tools,
            type,
            thumbnail_url,
            warning: { attaches: warning_attach, description: warning_description },
        } = this.props.guide.data;

        if (!title) {
            this.setState({ isSubmitting: false });
            return notification.warning({ message: 'Guide title cannot be empty' });
        }

        const guideStepsWithEmptyTitle = this.props.guide.data.steps
            .filter(({ title }) => !title)
            .map(({ sequence }) => ({ stepSequence: sequence, taskSequence: null }));
        const guideTasksWithEmptyTitle = this.props.guide.data.steps.flatMap(
            ({ sequence, tasks }) =>
                tasks
                    .filter(({ title }) => !title)
                    .map(task => ({
                        stepSequence: sequence,
                        taskSequence: task.sequence,
                    })),
        );
        const emptyTitles = [...guideStepsWithEmptyTitle, ...guideTasksWithEmptyTitle];

        if (emptyTitles.length > 0) {
            this.setState({ isSubmitting: false });
            return notification.warning({
                message: 'Guide Create Warning',
                description: (
                    <div>
                        <Text strong>The following steps/tasks title are emtpy:</Text>
                        {emptyTitles.map(({ stepSequence, taskSequence }, index) => (
                            <div key={index}>
                                <Typography>
                                    Step {stepSequence}{' '}
                                    {taskSequence ? `- Task ${taskSequence}` : ''}
                                </Typography>
                            </div>
                        ))}
                    </div>
                ),
            });
        }

        const formData = {
            company_id,
            description,
            privacy_level,
            title,
            tools,
            type,
            thumbnail_url,
            warning_description,
            attaches: await Promise.all(
                attaches.map(async attach =>
                    attach.originFileObj
                        ? {
                              company_id,
                              privacy_level,
                              description: '',
                              is_new_local_attach: true,
                              time_updated: new Date().toUTCString(),
                              title: attach.title,
                              type: attach.type,
                              updator_id: id,
                              blob: await getBase64Async(attach.originFileObj.file),
                              size: attach.size,
                          }
                        : attach,
                ),
            ),
            creator_id: id,
            steps: await Promise.all(
                steps.map(async step => ({
                    ...step,
                    attaches: await Promise.all(
                        step.attaches.map(async attach =>
                            attach.originFileObj
                                ? {
                                      company_id,
                                      privacy_level,
                                      description: '',
                                      is_new_local_attach: true,
                                      time_updated: new Date().toUTCString(),
                                      title: attach.title,
                                      type: attach.type,
                                      updator_id: id,
                                      blob: await getBase64Async(attach.originFileObj.file),
                                      size: attach.size,
                                  }
                                : attach,
                        ),
                    ),
                    tasks: await Promise.all(
                        step.tasks.map(async task => ({
                            ...task,
                            attaches: await Promise.all(
                                task.attaches.map(async attach =>
                                    attach.originFileObj
                                        ? {
                                              company_id,
                                              privacy_level,
                                              description: '',
                                              is_new_local_attach: true,
                                              time_updated: new Date().toUTCString(),
                                              title: attach.title,
                                              type: attach.type,
                                              updator_id: id,
                                              blob: await getBase64Async(attach.originFileObj.file),
                                              size: attach.size,
                                          }
                                        : attach,
                                ),
                            ),
                        })),
                    ),
                })),
            ),
            time_created: new Date().toUTCString(),
            warning_attach: await Promise.all(
                warning_attach.map(async attach =>
                    attach.originFileObj
                        ? {
                              company_id,
                              privacy_level,
                              description: '',
                              is_new_local_attach: true,
                              time_updated: new Date().toUTCString(),
                              title: attach.title,
                              type: attach.type,
                              updator_id: id,
                              blob: await getBase64Async(attach.originFileObj.file),
                              size: attach.size,
                          }
                        : attach,
                ),
            ),
        };

        if (this.props.guide.data.privacy_level === this.props.privacy_level.group) {
            if (this.props.guide_group.data.length > 0) {
                const request = await axios.post('/api/guide', formData, await checkTokenExpire());
                const { is_success, guide, message } = request.data;
                if (is_success) {
                    const request2 = await axios.post(
                        '/api/guide_group_info',
                        { guide_id: guide.id, groups: this.props.guide_group.data },
                        await checkTokenExpire(),
                    );
                    if (request2.data.is_success) {
                        this.setState({ isSubmitting: false });
                        notification.success({ message: 'Guide created successfully' });
                        return this.props.history.push('/guide/list');
                    } else {
                        this.setState({ isSubmitting: false });
                        return notification.error({
                            message: 'Guide Create Error',
                            description: 'Unexpected error! Guide could not be created',
                        });
                    }
                } else {
                    this.setState({ isSubmitting: false });
                    return notification.error({
                        message: 'Guide Create Error',
                        description: 'Unexpected error! Guide could not be created',
                    });
                }
            } else {
                this.setState({ isSubmitting: false });
                return notification.error({
                    message: 'Guide Modify Error',
                    description: 'You must select at least one group for this guide',
                });
            }
        } else {
            const request = await axios.post('/api/guide', formData, await checkTokenExpire());
            const { is_success } = request.data;
            if (is_success) {
                this.setState({ isSubmitting: false });
                notification.success({ message: 'Guide created successfully' });
                return this.props.history.push('/guide/list');
            } else {
                this.setState({ isSubmitting: false });
                return notification.warning({
                    message: request.data.message || 'Error occured while createing guide',
                });
            }
        }
    }

    onSortEnd({ oldIndex, newIndex }) {
        const movedArray = arrayMove(this.props.guide.data.steps, oldIndex, newIndex).map(
            (step, i) => ({ ...step, sequence: i + 1 }),
        );
        this.props.sortSteps(movedArray);
        this.props.selectStep(newIndex + 1, newIndex);
        this.props.selectTask(newIndex + 1);
        this.props.selectToolbar(`list-step-${newIndex + 1}`);
    }

    handleMenuChange(e) {
        this.setState({ selectedMenu: e.key });
    }

    render() {
        return (
            <React.Fragment>
                <div className={styles.GuideMenuContainer}>
                    <Menu
                        className={styles.GuideMenu}
                        defaultSelectedKeys={defaultSelectedKeys}
                        mode="horizontal"
                        onClick={this.handleMenuChange}
                    >
                        <Menu.Item key="summary">Summary</Menu.Item>
                        <Menu.Item key="steps">Steps & Tasks</Menu.Item>
                    </Menu>
                    <Button
                        icon="save"
                        loading={this.state.isSubmitting}
                        type="primary"
                        onClick={this.onFormSubmit}
                    >
                        Save
                    </Button>
                </div>
                <div className={this.state.selectedMenu === 'summary' ? '' : styles.HideContainer}>
                    <GuideSummary />
                </div>
                <div className={this.state.selectedMenu === 'steps' ? '' : styles.HideContainer}>
                    <StepContainer
                        useDragHandle
                        distance={2}
                        lockAxis="y"
                        onSortEnd={this.onSortEnd}
                    />
                </div>
            </React.Fragment>
        );
    }
}

function mapStateToProps({ current_user, guide, guide_group, privacy_level }) {
    return {
        current_user,
        guide,
        guide_group,
        privacy_level,
    };
}

export default compose(
    connect(mapStateToProps, {
        resetGuideData,
        resetGuideGroup,
        selectStep,
        selectTask,
        selectToolbar,
        setGuideMode,
        sortSteps,
    }),
    Form.create({ name: 'guide-create' }),
)(GuideCreate);
