import { Tab } from '@mui/material';
import { Tabs } from '@mui/material';
import React, { useState, useEffect } from 'react';
import StepContainer from '../StepContainer/StepContainer_WIP';
import { SortableContainer } from 'react-sortable-hoc';
// import StepContainer from '../StepContainer';
import GuideSummary from './GuideSummary';
import axios from 'axios';
import { authorizeRequest, fetchToken } from '../../utils/token';
import { useHistory, useParams } from 'react-router';
import Notification from '../Common/ETC/Notification';
import {
    cancelModifyGuide,
    fetchGuideData,
    fetchGuideGroup,
    modifyGuide,
    resetGuideData,
    saveModifyGuide,
    selectStep,
    selectTask,
    selectToolbar,
    setGuideMode,
    sortSteps,
} from '../../actions';
import { useDispatch, useSelector } from 'react-redux';
import EditIcon from '@mui/icons-material/Edit';
import './Style/Guide.css';
import { IconButton, Button } from '@mui/material';
import { getBase64Async } from '../../utils/getBase64Async';
import { GUIDE_TYPE_UUID } from './type';
import arrayMove from 'array-move';

const GuideView = props => {
    const { isReport } = props;

    const history = useHistory();
    const dispatch = useDispatch();
    let params = useParams();

    const current_user = useSelector(state => state.current_user.data);
    const buttons = useSelector(state => state.current_user.data.menu.buttons);
    const guide = useSelector(state => state.guide.data);
    const is_modifying = useSelector(state => state.is_modifying);
    const groupPrivacyLevel = useSelector(state => state.privacy_level.group);
    const guide_group = useSelector(state => state.guide_group.data);

    const [tabValue, setTabValue] = useState('summary');
    const [isFetching, setIsFetching] = useState(false);
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [guideNotFound, setGuideNotFound] = useState(false);

    const [notification, setNotification] = useState({
        open: false,
        message: null,
        type: null,
    });

    useEffect(() => {
        dispatch(setGuideMode('VIEW'));
        setIsFetching(true);
        const fetchGuide = async () => {
            let request;
            // 요청한 가이드가 리포트일 경우 그에 따른 parameter 제공
            if (isReport) {
                request = await dispatch(fetchGuideData(params?.guide_id, params?.id));
            } else {
                request = await dispatch(fetchGuideData(params.id));
                await dispatch(fetchGuideGroup(params.id));
            }

            return request;
        };

        fetchGuide().then(request => {
            const { id, guide_id } = request;
            const currentGuideId = guide_id || params.id;
            const { is_system_admin, is_company_admin } = current_user;

            guideAccessibility(currentGuideId);

            // 사용자가 시스템 어드민, 컴퍼니 어드민 또는 접근하려는 가이드 아이디가 일치시 가이드 보여주는 로직
            if (is_system_admin || is_company_admin || id === currentGuideId) {
                setGuideNotFound(false);
                setIsFetching(false);
            } else {
                setGuideNotFound(true);
                setIsFetching(false);
            }
        });
    }, []);

    useEffect(() => {
        return () => {
            dispatch(cancelModifyGuide());
            dispatch(resetGuideData());
            dispatch(selectStep('', ''));
            dispatch(selectTask('', '', ''));
        };
    }, []);

    const onFormSubmit = async e => {
        e.preventDefault();
        setIsSubmitting(true);
        const { id, company_id } = current_user;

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
        } = guide;
        if (!title) {
            setIsSubmitting(false);
            setNotification({
                open: true,
                message: 'Guide title cannot be empty',
                type: 'warning',
            });
        }

        const guideStepsWithEmptyTitle = guide.steps
            .filter(({ title }) => !title)
            .map(({ sequence }) => ({ stepSequence: sequence, taskSequence: null }));

        const guideTasksWithEmptyTitle = guide.steps.flatMap(({ sequence, tasks }) =>
            tasks
                .filter(({ title }) => !title)
                .map(task => ({
                    stepSequence: sequence,
                    taskSequence: task.sequence,
                })),
        );

        const emptyTitles = [...guideStepsWithEmptyTitle, ...guideTasksWithEmptyTitle];

        if (emptyTitles.length > 0) {
            setIsSubmitting(false);
            setNotification({
                open: true,
                message: (
                    <span>
                        {'The following steps/tasks title are emtpy:'}
                        {emptyTitles.map(({ stepSequence, taskSequence }, index) => (
                            <div key={index}>
                                Step {stepSequence} {taskSequence ? `- Task ${taskSequence}` : ''}
                            </div>
                        ))}
                    </span>
                ),
                type: 'warning',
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
            type: typeTextToUUID(type),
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
            warning_id: guide.warning.id,
        };

        if (privacy_level === groupPrivacyLevel) {
            if (guide_group.length > 0) {
                await axios.post(
                    '/api/guide_group_info',
                    { guide_id, groups: guide_group },
                    authorizeRequest(),
                );
            } else {
                setIsSubmitting(false);
                setNotification({
                    open: true,
                    message: 'You must select at least one group for this guide',
                    type: 'warning',
                });
            }
        } else {
            await axios.delete('/api/guide_group_info', {
                headers: { Authorization: `Bearer ${fetchToken()}` },
                data: { guide_id },
            });
        }
        const request = await axios.put('/api/guide', formData, authorizeRequest());
        const { is_success } = request.data;
        if (is_success) {
            setIsSubmitting(false);
            dispatch(saveModifyGuide());
            setNotification({
                open: true,
                message: 'Guide successfully modified',
                type: 'success',
            });
        } else {
            setIsSubmitting(false);
            setNotification({
                open: true,
                message: 'Changes to guide detail could not be saved',
                type: 'error',
            });
        }
    };

    const onSortEnd = ({ oldIndex, newIndex }) => {
        const movedArray = arrayMove(guide.steps, oldIndex, newIndex).map((step, i) => ({
            ...step,
            sequence: i + 1,
        }));

        sortSteps(movedArray);
        selectStep(newIndex + 1, newIndex);
        selectTask(newIndex + 1);
        selectToolbar(`list-step-${newIndex + 1}`);
    };

    const typeTextToUUID = type => {
        return GUIDE_TYPE_UUID[type];
    };

    const handleTabChange = (e, newValue) => {
        setTabValue(newValue);
    };

    const handleModifyCancel = () => {
        dispatch(cancelModifyGuide());
        dispatch(fetchGuideData(params.id));
    };

    const handleNotificationClose = () => {
        setNotification({ ...notification, open: false });
    };

    const guideAccessibility = async guideId => {
        const request = await axios.get(
            `/api/guide_accessiblity?id=${guideId}`,
            authorizeRequest(),
        );
        const { is_success, is_accessible } = request.data;
        if (is_success) {
            if (!is_accessible) {
                history.push(`/guide/list`);
                setNotification({
                    open: true,
                    message: 'Unable to connect - You do not have access rights.',
                    type: 'warning',
                });
            }
        } else {
            setNotification({
                open: true,
                message: 'Unexpected error - There was an error while fetching the Guide data',
                type: 'error',
            });
        }
    };

    const isButtonDisabled = () => {
        if (
            buttons.find(({ feature_id }) => feature_id === 3002) ||
            current_user.data.id === guide.creator_id
        ) {
            return false;
        }
        return true;
    };

    const SortableStepContainer = SortableContainer(StepContainer);

    return (
        <>
            <div className="GuideMenuContainer">
                <Tabs value={tabValue} onChange={handleTabChange} sx={{ margin: 'auto' }}>
                    <Tab label="summary" value="summary" />
                    <Tab label="steps & Tasks" value="steps" />
                </Tabs>
                {!is_modifying && !isReport && (
                    <IconButton
                        disabled={isButtonDisabled()}
                        color="primary"
                        onClick={() => dispatch(modifyGuide())}
                    >
                        <EditIcon />
                    </IconButton>
                )}
                {is_modifying && (
                    <>
                        <Button color="primary" onClick={onFormSubmit}>
                            Save
                        </Button>
                        <Button color="primary" onClick={handleModifyCancel}>
                            Cancel
                        </Button>
                    </>
                )}
            </div>
            {tabValue === 'summary' && <GuideSummary />}
            {tabValue === 'steps' && (
                // <StepContainer
                <SortableStepContainer
                    useDragHandle
                    distance={2}
                    isReport={isReport}
                    lockAxis="y"
                    onSortEnd={onSortEnd}
                />
            )}
            <Notification
                visible={notification.open}
                type={notification.type}
                message={notification.message}
                onClose={handleNotificationClose}
            />
        </>
    );
};

export default GuideView;
