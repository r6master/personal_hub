import React, { Component } from 'react';
import { connect } from 'react-redux';
import axios from 'axios';
import { Modal, Select, Typography } from 'antd';
import DataTable from '../DataTable';
import { checkTokenExpire } from '../../utils/auth';
import styles from './Modals.module.css';

const { Title } = Typography;
const { Option } = Select;
const columns = [
    {
        title: 'Title',
        field: 'title',
        cellStyle: {
            textOverflow: 'ellipsis',
            whiteSpace: 'nowrap',
            overflow: 'hidden',
            maxWidth: 200,
        },
    },
    {
        title: 'Description',
        field: 'description',
        cellStyle: {
            textOverflow: 'ellipsis',
            whiteSpace: 'nowrap',
            overflow: 'hidden',
            maxWidth: 200,
        },
    },
    {
        title: 'Type',
        field: 'type',
    },
];

class AttachGuideModal extends Component {
    constructor(props) {
        super(props);
        this.state = {
            data: [],
            isFetching: false,
            selectedGuide: null,
            selectedStepSequence: null,
            steps: [],
        };
        this.handleRowClick = this.handleRowClick.bind(this);
        this.handleModalOk = this.handleModalOk.bind(this);
    }

    async componentDidMount() {
        const { privacy_level } = this.props.guide.data;
        const guide_groups = this.props.guide_group.data.map(element => `'${element}'`);
        const company_id = this.props.guide.data.company_id
            ? this.props.guide.data.company_id
            : this.props.current_user.data.company_id;
        const group_id = guide_groups.length > 0 ? guide_groups : null;
        this.setState({ isFetching: true });
        console.log(privacy_level, company_id, group_id);
        const request = await axios.get(
            `/api/attachable_guide?privacy_level=${privacy_level}&company_id=${company_id}&group_id=${JSON.stringify(
                group_id,
            )}`,
            await checkTokenExpire(),
        );
        const { is_success, guides } = request.data;
        if (is_success) {
            this.setState({ data: guides, isFetching: false });
        }
    }

    async handleRowClick(data) {
        const request = await axios.get(`/api/steps?guide_id=${data.id}`, await checkTokenExpire());
        const { is_success, steps } = request.data;
        if (is_success) {
            this.setState({
                selectedGuide: data,
                steps: steps,
            });
        }
    }

    handleModalOk() {
        this.props.onRowClick({
            ...this.state.selectedGuide,
            step_index: this.state.selectedStepSequence,
        });
        this.props.onCancel();
    }

    renderSteps() {
        return (
            <Select
                className={styles.GroupInput}
                placeholder="Select a step"
                onSelect={(_value, { props }) =>
                    this.setState({ selectedStepSequence: props.sequence })
                }
            >
                {this.state.steps.map(({ id, sequence, title }) => (
                    <Option key={id} sequence={sequence}>
                        {title}
                    </Option>
                ))}
            </Select>
        );
    }

    render() {
        return (
            <Modal
                destroyOnClose
                onCancel={this.props.onCancel}
                onOk={this.handleModalOk}
                okButtonProps={{ disabled: this.state.selectedGuide ? false : true }}
                visible={this.props.visible}
                width={this.props.width}
            >
                <DataTable
                    columns={columns}
                    data={this.state.data}
                    height="30vh"
                    onRowClick={this.handleRowClick}
                />
                {this.state.selectedGuide && (
                    <React.Fragment>
                        <Title level={4}>{this.state.selectedGuide.title}</Title>
                        {this.state.steps.length > 0 && this.renderSteps()}
                    </React.Fragment>
                )}
            </Modal>
        );
    }
}

function mapStateToProps({ current_user, guide, guide_group }) {
    return {
        current_user,
        guide,
        guide_group,
    };
}

export default connect(mapStateToProps)(AttachGuideModal);
