import React, { Component } from 'react';
import { connect } from 'react-redux';
import { Col, Row, Form } from 'antd';
import { fetchTools } from '../../actions';
import AttachModal from '../Modals/AttachModal';
import AssignGuideGroupModal from '../Modals/AssignGuideGroupModal';
import Summary from './Summary';
import Settings from './Settings';
import Tools from './Tools';
import Warning from './Warning';

class GuideSummary extends Component {
  constructor(props) {
    super(props);
    this.state = {
      isGroupBtnVisible: false,
      isGuideGroupModalVisible: false,
      previewModalVisible: false,
      previewType: null,
      previewUrl: null
    };
    this.onPreviewModalCancel = this.onPreviewModalCancel.bind(this);
    this.onGuideGroupModalCancel = this.onGuideGroupModalCancel.bind(this);
    this.onGuideGroupModalOpen = this.onGuideGroupModalOpen.bind(this);
  }

  componentDidMount() {
    this.props.fetchTools();
  }

  onPreviewModalCancel() {
    this.setState({ previewModalVisible: false });
  }

  onGuideGroupModalOpen() {
    this.setState({ isGuideGroupModalVisible: true });
  }

  onGuideGroupModalCancel() {
    this.setState({ isGuideGroupModalVisible: false });
  }

  render() {
    return (
      <Form onSubmit={this.onFormSubmit}>
        <Row gutter={24}>
          <Col xs={24} sm={24} md={24} lg={12} xl={12}>
            <Summary isModifying={this.props.isModifying} mode={this.props.mode} />
            <Settings isModifying={this.props.isModifying} mode={this.props.mode} />
          </Col>
          <Col xs={24} sm={24} md={24} lg={12} xl={12}>
            <Tools isModifying={this.props.isModifying} mode={this.props.mode} />
            <Warning isModifying={this.props.isModifying} mode={this.props.mode} />
          </Col>
        </Row>
        <AttachModal
          handleOnCancel={this.onPreviewModalCancel}
          isVisible={this.state.previewModalVisible}
          type={this.state.previewType}
          url={this.state.previewUrl}
        />
        <AssignGuideGroupModal
          mode={this.props.mode}
          visible={this.state.isGuideGroupModalVisible}
          onCancel={this.onGuideGroupModalCancel}
        />
      </Form>
    );
  }
}

function mapStateToProps({ tools }) {
  return {
    tools
  };
}

export default connect(mapStateToProps, { fetchTools })(Form.create({ name: 'guide-create' })(GuideSummary));