const axios = require('axios');
const passport = require('passport');
const query = require('../query');
// const create_file = require('../utils/create_file');
const get_daily_report_data = require('../utils/get_daily_report_data');
const get_daily_progress_data = require('../utils/get_daily_progress_data');
const logger = require('../utils/logger')('report.js');
const AUTHENTICATE = passport.authenticate('jwt', {
    session: false
});
const storage = require("../utils/storage");

module.exports = app => {
    app.get('/api/my_report', AUTHENTICATE, async (req, res) => {
        try {
            const reports_list = await query.get_reports_list(req.user.id);
            return res.status(200).send({
                is_success: true,
                reports: reports_list.rows,
                message: ''
            });
        } catch (err) {
            return res.status(200).send({
                is_success: false,
                message: err.message
            });
        }
    });

    app.get('/api/reports', AUTHENTICATE, async (req, res) => {
        try {
            const reports_list = await query.get_reports_list_by_user(
                req.user.id,
                req.query.company_id
            );
            return res.status(200).send({
                is_success: true,
                reports: reports_list.rows,
                message: ''
            });
        } catch (err) {
            return res.status(200).send({
                is_success: false,
                message: err.message
            });
        }
    });

    app.get('/api/report', AUTHENTICATE, async (req, res) => {
        try {
            const {
                id,
                guide_id
            } = req.query;
            const report_detail = await query.get_report_detail(id);
            const report_result = await query.get_report_result(id);
            const guide_detail = await query.get_guide_detail(guide_id, req.user.id);
            const guide_attaches = await query.get_guide_attach(guide_id);
            const warning = await query.get_warning(guide_id);
            const warning_attaches = await query.get_warning_attach(guide_id);
            const tools = await query.get_guide_tool(guide_id);
            const steps_and_tasks = await query.get_steps_and_tasks(guide_id);

            const report_data = {
                ...report_detail.rows[0],
                results: report_result.rows,
            };

            const merged_steps = steps_and_tasks.rows.reduce((acc, curr) => {
                const duplicate = acc.find(({
                    id
                }) => id === curr.step_id);
                if (duplicate) {
                    duplicate.tasks.push({
                        description: curr.task_description,
                        id: curr.task_id,
                        is_mandatory: curr.is_mandatory,
                        sequence: curr.task_sequence,
                        title: curr.task_title,
                        type: curr.task_type,
                    });
                    return acc;
                } else {
                    return acc.concat({
                        description: curr.step_description,
                        expected_time: curr.expected_time,
                        id: curr.step_id,
                        sequence: curr.step_sequence,
                        title: curr.step_title,
                        tasks: curr.task_sequence ?
                            [{
                                description: curr.task_description,
                                id: curr.task_id,
                                is_mandatory: curr.is_mandatory,
                                sequence: curr.task_sequence,
                                title: curr.task_title,
                                type: curr.task_type || 'NONE',
                            }, ] :
                            [],
                    });
                }
            }, []);

            const guide_data = {
                ...guide_detail.rows[0],
                attaches: guide_attaches.rows.map(attach => ({
                    ...attach,
                    uid: attach.resource_id,
                })),
                steps: await Promise.all(
                    merged_steps.map(async step => {
                        const step_attaches = await query.get_step_attach(step.id);
                        return {
                            ...step,
                            attaches: step_attaches.rows.map(attach => ({
                                ...attach,
                                type: attach.type,
                                uid: attach.resource_id || attach.guide_id,
                                url: attach.guide_id ? '/icon/model.png' : attach.url,
                            })),
                            tasks: await Promise.all(
                                step.tasks.map(async task => {
                                    const task_actions = await query.get_task_action_for_checklist(
                                        task.id
                                    );
                                    const task_attaches = await query.get_task_attach(task.id);
                                    return {
                                        ...task,
                                        actions: task_actions.rows,
                                        attaches: task_attaches.rows.map(attach => ({
                                            ...attach,
                                            type: attach.type,
                                            uid: attach.resource_id || attach.guide_id,
                                            url: attach.guide_id ? '/icon/model.png' : attach.url,
                                        })),
                                    };
                                })
                            ),
                        };
                    })
                ),
                tools: tools.rows.map(
                    ({
                        tool_id,
                        guide_id,
                        title,
                        tool_type,
                        url
                    }) => ({
                        guide_id,
                        title,
                        id: tool_id,
                        type: tool_type ? tool_type : 'Etc',
                        url: tool_id ? url : 'image/etc/etc.png',
                    })
                ),
                warning: {
                    ...warning.rows[0],
                    attaches: warning_attaches.rows.map(attach => ({
                        ...attach,
                        uid: attach.resource_id,
                    })),
                },
            };

            return res.status(200).send({
                is_success: true,
                guide: guide_data,
                report: report_data,
                message: ''
            });
        } catch (err) {
            return res.status(200).send({
                is_success: false,
                message: err.message
            });
        }
    });

    app.get('/api/report_time_finish', AUTHENTICATE, async (req, res) => {
        try {
            const request = await query.get_report_time_finished(
                req.user.id,
                req.query.id
            );
            return res.status(200).send({
                is_success: true,
                times: request.rows
            });
        } catch (err) {
            return res.status(200).send({
                is_success: false,
                message: err.message
            });
        }
    });

    app.post('/api/report', AUTHENTICATE, async (req, res) => {
        const {
            guide_id,
            creator_id,
            time_start,
            time_finish,
            results
        } = req.body;
        try {
            logger.info(`Report created: ${JSON.stringify(req.body)}`);
            const new_report = await query.create_report(
                guide_id,
                creator_id,
                time_start,
                time_finish
            );

            for (const item of results) {
                const {
                    step_id,
                    task_id,
                    action_id,
                    time_input,
                    result,
                    image_data,
                } = item;
                let report_result;
                if (image_data) {
                    const File = storage.extractPathData(
                        type,
                        blob,
                        id,
                        null,
                        true
                    );
                    await storage.uploadFile(File);
                    const {
                        file_name,
                        folder,
                        uuid
                    } = File;
                    const url = `${folder}/${uuid}/${file_name}`;
                    report_result = url;
                } else {
                    report_result = result;
                }

                logger.info(`Report result created: ${report_result}`);
                await query.create_report_result(
                    new_report.rows[0].id,
                    step_id,
                    task_id,
                    action_id,
                    time_input,
                    report_result
                );
            }

            const report_results_for_analytics = await query.get_report_results_for_analytics(
                new_report.rows[0].id
            );
            const report_results_array = report_results_for_analytics.rows
                .map(({
                    result
                }) => result)
                .map(value => {
                    if (value.toLowerCase() === 'true') return 1;
                    if (value.toLowerCase() === 'false') return 0;
                    return parseFloat(value);
                });

            const request = await axios.put('http://133.186.135.100/ai/predict', {
                id: guide_id,
                value: report_results_array,
            });

            if (request.data.success) {
                const {
                    prediction_true,
                    prediction_false
                } = request.data;
                await query.create_report_prediction({
                    report_id: new_report.rows[0].id,
                    prediction_true,
                    prediction_false,
                });
                logger.info(request.data.message);
                return res.status(201).send({
                    is_success: true,
                    message: request.data.message
                });
            } else {
                logger.info(request.data.message);
                return res
                    .status(201)
                    .send({
                        is_success: false,
                        message: request.data.message
                    });
            }
        } catch (err) {
            logger.error(`Error while creating report: ${err}`);
            return res.status(200).send({
                is_success: false,
                message: err.message
            });
        }
    });

    app.post('/api/daily_report', async (req, res) => {
        try {
            const data = await get_daily_report_data({
                ...req.body
            });
            logger.info(`Daily report created: ${JSON.stringify(data)}`);
            return res.status(200).send({
                is_success: true,
                report: data,
                message: ''
            });
        } catch (err) {
            logger.error(`Error while creating daily report: ${err}`);
            return res.status(200).send({
                is_success: false,
                message: err.message
            });
        }
    });

    app.post('/api/daily_progress', async (req, res) => {
        try {
            const data = await get_daily_progress_data({
                ...req.body
            });
            logger.info(`Daily progress created: ${JSON.stringify(data)}`);
            return res.status(200).send({
                is_success: true,
                progress: data,
                message: ''
            });
        } catch (err) {
            logger.error(`Error while creating daily progress: ${err}`);
            return res.status(200).send({
                is_success: false,
                message: err.message
            });
        }
    });

    app.get('/api/abnormal_reports', AUTHENTICATE, async (req, res) => {
        try {
            const data = await query.get_abnormal_reports(req.query.company_id);
            return res.status(200).send({
                is_success: true,
                reports: data.rows,
                message: ''
            });
        } catch (err) {
            return res.status(200).send({
                is_success: false,
                message: err.message
            });
        }
    });
};