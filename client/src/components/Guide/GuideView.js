import React, { Component } from 'react';
import { compose } from 'redux';
import { connect } from 'react-redux';
import { Button, Form, Menu, Result, notification, Typography } from 'antd';
import axios from 'axios';
import {
    fetchGuideData,
    resetGuideData,
    resetGuideGroup,
    fetchGuideGroup,
    modifyGuide,
    cancelModifyGuide,
    selectStep,
    selectTask,
    selectToolbar,
    setGuideMode,
    sortSteps,
    saveModifyGuide,
} from '../../actions';
import arrayMove from 'array-move';
import Loader from '../Common/ETC/Loader';
import GuideSummary from './GuideSummary';
import StepContainer from '../StepContainer';
import { checkTokenExpire, fetchToken } from '../../utils/auth';
import { getBase64Async } from '../../utils/getBase64Async';
import styles from './Style/Guide.module.css';

const { Text } = Typography;

const defaultSelectedKeys = ['summary'];

class GuideView extends Component {
    constructor(props) {
        super(props);
        this.state = {
            isFetching: false,
            isSubmitting: false,
            guideNotFound: false,
            selectedMenu: 'summary',
        };
        this.onFormSubmit = this.onFormSubmit.bind(this);
        this.onSortEnd = this.onSortEnd.bind(this);
        this.handleMenuChange = this.handleMenuChange.bind(this);
        this.handleModifyCancel = this.handleModifyCancel.bind(this);
        this.handleBackToList = this.handleBackToList.bind(this);
    }

    async guideAccessibility(guide_id) {
        const request = await axios.get(
            `/api/guide_accessiblity?id=${guide_id}`,
            await checkTokenExpire(),
        );
        const { is_success, is_accessible } = request.data;
        if (is_success) {
            if (!is_accessible) {
                this.props.history.push(`/guide/list`);
                notification.warning({
                    message: 'Unable to connect',
                    description: 'You do not have access rights.',
                });
            }
        } else {
            notification.error({
                message: 'Unexpected error',
                description: 'There was an error while fetching the Guide data',
            });
        }
    }

    async componentDidMount() {
        this.props.setGuideMode('VIEW');
        this.setState({ isFetching: true });
        let request;

        // 요청한 가이드가 리포트일 경우 그에 따른 parameter 제공
        if (this.props.isReport) {
            request = await this.props.fetchGuideData(
                this.props.match.params.guide_id,
                this.props.match.params.id,
            );
        } else {
            request = await this.props.fetchGuideData(this.props.match.params.id);
            await this.props.fetchGuideGroup(this.props.match.params.id);
        }
        const { id, guide_id } = request;
        const currentGuideId = guide_id || this.props.match.params.id;
        const { is_system_admin, is_company_admin } = this.props.current_user.data;

        this.guideAccessibility(currentGuideId);

        // 사용자가 시스템 어드민, 컴퍼니 어드민 또는 접근하려는 가이드 아이디가 일치시 가이드 보여주는 로직
        if (is_system_admin || is_company_admin || id === currentGuideId) {
            this.setState({ guideNotFound: false, isFetching: false });
        } else {
            this.setState({ guideNotFound: true, isFetching: false });
        }
    }

    componentWillUnmount() {
        this.props.cancelModifyGuide();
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
            creator_id,
            description,
            privacy_level,
            report_id,
            steps,
            title,
            tools,
            type,
            id: guide_id,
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
            creator_id,
            description,
            privacy_level,
            report_id,
            title,
            tools,
            type,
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
                              blob: await getBase64Async(attach.originFileObj),
                              size: attach.size,
                          }
                        : attach,
                ),
            ),
            id: guide_id,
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
                                      blob: await getBase64Async(attach.originFileObj),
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
                                              blob: await getBase64Async(attach.originFileObj),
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
                              blob: await getBase64Async(attach.originFileObj),
                              size: attach.size,
                          }
                        : attach,
                ),
            ),
            warning_id: this.props.guide.data.warning.id,
        };

        if (privacy_level === this.props.privacy_level.group) {
            if (this.props.guide_group.data.length > 0) {
                await axios.post(
                    '/api/guide_group_info',
                    { guide_id, groups: this.props.guide_group.data },
                    await checkTokenExpire(),
                );
            } else {
                this.setState({ isSubmitting: false });
                return notification.warning({
                    message: 'You must select at least one group for this guide',
                });
            }
        } else {
            await axios.delete('/api/guide_group_info', {
                headers: { Authorization: `Bearer ${fetchToken()}` },
                data: { guide_id },
            });
        }
        const request = await axios.put('/api/guide', formData, await checkTokenExpire());
        const { is_success } = request.data;
        if (is_success) {
            this.setState({ isSubmitting: false });
            this.props.saveModifyGuide();
            return notification.success({ message: 'Guide successfully modified' });
        } else {
            this.setState({ isSubmitting: false });
            return notification.error({
                message: 'Changes to guide detail could not be saved',
            });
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

    handleModifyCancel() {
        this.props.cancelModifyGuide();
        this.props.fetchGuideData(this.props.match.params.id);
        this.props.form.resetFields();
    }

    handleBackToList() {
        if (this.props.isReport) {
            this.props.history.push('/report/list');
        } else {
            this.props.history.push('/guide/list');
        }
    }

    render() {
        if (this.state.isFetching) {
            return (
                <Loader
                    height={'90vh'}
                    delay={1000}
                    tip="Please wait while fetching guide data..."
                />
            );
        }

        if (this.props.guide.data.type === 'AR' || this.state.guideNotFound) {
            return (
                <Result
                    status="error"
                    title={this.props.isReport ? 'Report Not Found' : 'Guide Not Found'}
                    subTitle={
                        this.props.isReport
                            ? 'The requested report is not found. Please check the report id and/or guide id'
                            : 'The requested guide is not found. Please check the guide id'
                    }
                    extra={
                        <Button type="primary" icon="arrow-left" onClick={this.handleBackToList}>
                            Back to List
                        </Button>
                    }
                />
            );
        }

        const isButtonDisabled = () => {
            if (
                this.props.buttons.find(({ feature_id }) => feature_id === 3002) ||
                this.props.current_user.data.id === this.props.guide.data.creator_id
            ) {
                return false;
            }
            return true;
        };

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
                        {this.props.guide.data.steps.length > 0 && (
                            <Menu.Item key="steps">Steps & Tasks</Menu.Item>
                        )}
                    </Menu>
                    {!this.props.is_modifying && !this.props.isReport && (
                        <Button
                            disabled={isButtonDisabled()}
                            icon="edit"
                            type="primary"
                            shape="circle"
                            onClick={this.props.modifyGuide}
                        />
                    )}
                    {this.props.is_modifying && (
                        <React.Fragment>
                            <Button
                                className={styles.SaveBtn}
                                icon="save"
                                loading={this.state.isSubmitting}
                                type="primary"
                                onClick={this.onFormSubmit}
                            >
                                Save
                            </Button>
                            <Button icon="close" onClick={this.handleModifyCancel}>
                                Cancel
                            </Button>
                        </React.Fragment>
                    )}
                </div>
                <div className={this.state.selectedMenu === 'summary' ? '' : styles.HideContainer}>
                    <GuideSummary />
                </div>
                <div className={this.state.selectedMenu === 'steps' ? '' : styles.HideContainer}>
                    <StepContainer
                        useDragHandle
                        distance={2}
                        isReport={this.props.isReport}
                        lockAxis="y"
                        onSortEnd={this.onSortEnd}
                    />
                </div>
            </React.Fragment>
        );
    }
}

function mapStateToProps({ current_user, guide, guide_group, is_modifying, privacy_level }) {
    return {
        buttons: current_user.data.menu.buttons,
        current_user,
        guide,
        guide_group,
        is_modifying,
        privacy_level
    };
}

export default compose(
    connect(mapStateToProps, {
        fetchGuideData,
        resetGuideData,
        resetGuideGroup,
        fetchGuideGroup,
        modifyGuide,
        cancelModifyGuide,
        selectStep,
        selectTask,
        selectToolbar,
        setGuideMode,
        sortSteps,
        saveModifyGuide,
    }),
    Form.create({ name: 'guide-modify' }),
)(GuideView);
