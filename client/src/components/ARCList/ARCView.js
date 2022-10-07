import React, { Component } from 'react';
import { compose } from 'redux';
import { connect } from 'react-redux';
import { Button, Form, Menu, Result, notification, Typography, Row, Col } from 'antd';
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
} from '../../actions';
import Loader from '../Common/ETC/Loader';
import { checkTokenExpire, fetchToken } from '../../utils/auth';
import { getLocalTime } from '../../utils/getLocalTime';
import { getBase64Async } from '../../utils/getBase64Async';
import styles from './ARCList.module.css';
import CommentList from './CommentList';
import HistoryList from './HistoryList';
import AssetList from './AssetList';

const { Text } = Typography;

class ARCView extends Component {
    constructor(props) {
        super(props);
        this.state = {
            isFetching: false,
            isSubmitting: false,
            guideNotFound: false,
            selectedMenu: 'comments',
            defaultSelectedKeys: ['comments'],
        };
        this.onFormSubmit = this.onFormSubmit.bind(this);
        this.handleMenuChange = this.handleMenuChange.bind(this);
        this.handleModifyCancel = this.handleModifyCancel.bind(this);
        this.handleBackToList = this.handleBackToList.bind(this);
        this.handleImageError = this.handleImageError.bind(this);
    }

    async arcAccessibility(guide_id) {
        const request = await axios.get(
            `/api/guide_accessiblity?id=${guide_id}`,
            await checkTokenExpire(),
        );
        const { is_success, is_accessible } = request.data;
        if (is_success) {
            if (!is_accessible) {
                this.props.history.push(`/3da/list`);
                notification.warning({
                    message: 'Unable to connect',
                    description: 'You do not have access rights.',
                });
            }
        } else {
            notification.error({
                message: 'Unexpected error',
                description: 'There was an error while fetching the ARC data',
            });
        }
    }

    async componentDidMount() {
        this.props.setGuideMode('VIEW');
        this.setState({ isFetching: true });
        let request;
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

        this.arcAccessibility(currentGuideId);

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
            return notification.success({ message: 'Guide successfully modified' });
        } else {
            this.setState({ isSubmitting: false });
            return notification.error({
                message: 'Changes to guide detail could not be saved',
            });
        }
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
        this.props.history.push('/3da/list');
    }

    handleImageError(e) {
        e.target.onerror = null;
        e.target.src = '/icon/image.png';
        e.target.className = styles.IconImage;
    }

    renderTimeUpdated() {
        const { fullDate } = getLocalTime(this.props.guide.data.time_updated);
        return (
            <Typography>
                <Text strong>Time Updated: </Text> {fullDate}
            </Typography>
        );
    }

    renderPrivacyLevel(id) {
        let privacyLevel;
        if (id === this.props.privacy_level.public) privacyLevel = 'Public';
        if (id === this.props.privacy_level.company) privacyLevel = 'Company';
        if (id === this.props.privacy_level.group) privacyLevel = 'Group';
        if (id === this.props.privacy_level.private) privacyLevel = 'Private';
        return (
            <Typography>
                <Text strong>Privacy Level: </Text> {privacyLevel}
            </Typography>
        );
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

        if (this.props.guide.data.type !== '3da' || this.state.guideNotFound) {
            return (
                <Result
                    status="error"
                    title="ARC Not Found"
                    subTitle="The requested ARC is not found. Please check the ARC ID"
                    extra={
                        <Button type="primary" icon="arrow-left" onClick={this.handleBackToList}>
                            Back to List
                        </Button>
                    }
                />
            );
        }

        return (
            <Row gutter={14} className={styles.Container}>
                <Col xl={12} lg={12} md={12} sm={24} xs={24}>
                    <img
                        className={styles.Thumbnail}
                        src={`/${this.props.guide.data.thumbnail_url}`}
                        alt="thumbnail"
                        width={500}
                        onError={this.handleImageError}
                    />
                    <Typography>
                        <Text strong>Title: </Text> {this.props.guide.data.title}
                    </Typography>
                    <Typography>
                        <Text strong>Description: </Text> {this.props.guide.data.description}
                    </Typography>
                    <Typography>
                        <Text strong>Type: </Text> {this.props.guide.data.type}
                    </Typography>
                    {this.renderPrivacyLevel(this.props.guide.data.privacy_level)}
                    <Typography>
                        <Text strong>Creator: </Text> {this.props.guide.data.first_name}{' '}
                        {this.props.guide.data.last_name}
                    </Typography>
                    {this.renderTimeUpdated(this.props.guide.data.time_updated)}
                    <Typography>
                        <Text strong>Downloads: </Text> {this.props.guide.data.download_count}
                    </Typography>
                    <Typography>
                        <Text strong>Likes: </Text> {this.props.guide.data.like_count}
                    </Typography>
                    <Typography>
                        <Text strong>Comments: </Text> {this.props.guide.data.comment_count || 0}
                    </Typography>
                </Col>
                <Col xl={12} lg={12} md={12} sm={24} xs={24}>
                    <Menu
                        className={styles.GuideMenu}
                        defaultSelectedKeys={this.state.defaultSelectedKeys}
                        mode="horizontal"
                        onClick={this.handleMenuChange}
                    >
                        {this.props.guide.data.steps.length > 0 && (
                            <Menu.Item key="steps">Steps & Tasks</Menu.Item>
                        )}
                        <Menu.Item key="comments">
                            Comments ({this.props.comment_count || 0})
                        </Menu.Item>
                        <Menu.Item key="history">History</Menu.Item>
                        <Menu.Item key="assets">Asset List</Menu.Item>
                    </Menu>
                    {this.state.selectedMenu === 'comments' && <CommentList />}
                    {this.state.selectedMenu === 'history' && <HistoryList />}
                    {this.state.selectedMenu === 'assets' && <AssetList />}
                </Col>
            </Row>
        );
    }
}

function mapStateToProps({
    comments,
    current_user,
    guide,
    guide_group,
    is_modifying,
    privacy_level,
}) {
    return {
        comment_count: comments.total_count,
        buttons: current_user.data.menu.buttons,
        current_user,
        guide,
        guide_group,
        is_modifying,
        privacy_level,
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
    }),
    Form.create({ name: 'guide-modify' }),
)(ARCView);
