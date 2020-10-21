import React, { Component } from 'react';
import { connect } from 'react-redux';
import axios from 'axios';
import { Button, Form, Input, notification } from 'antd';
import Loader from '../Loader';
import CompanyFilterDropdown from '../CompanyFilterDropdown';
import GroupLevelDropdownWrapper from '../GroupLevelDropdownWrapper';
import {
  fetchCompanyList,
  fetchCompanyGroup,
  fetchGroupLevelData,
  resetGroupLevelData,
  resetSelectedGroupLevelItem,
  setGroupLevelItem,
} from '../../actions';
import withAdmin from '../../hocs/withAdmin';
import { authorizeRequest } from '../../utils/token';
import styles from './GroupInfo.module.css';

const { TextArea } = Input;

class GroupInfo extends Component {
  constructor(props) {
    super(props);
    this.state = {
      isModifying: false,
      isSubmitting: false,
      selectedCompanyId: null,
      selectedGroupLevel1Item: null,
      selectedGroupLevel2Item: null,
      selectedGroupLevel3Item: null,
      selectedGroupLevel4Item: null,
    };
    this.handleFormSubmit = this.handleFormSubmit.bind(this);
    this.handleModify = this.handleModify.bind(this);
    this.handleCompanyFilterDropdownSelect = this.handleCompanyFilterDropdownSelect.bind(
      this
    );
    this.handleGroupDropdownSelect = this.handleGroupDropdownSelect.bind(this);
  }

  async componentDidMount() {
    const { company_id, is_system_admin } = this.props.current_user.data;
    if (is_system_admin) {
      const request = await this.props.fetchCompanyList();
      if (request.length > 0) {
        this.props.fetchCompanyGroup(request[0].id);
        this.props.fetchGroupLevelData(1, request[0].id);
        this.setState({ selectedCompanyId: request[0].id });
      }
    } else {
      this.props.fetchCompanyGroup(company_id);
      this.props.fetchGroupLevelData(1, company_id);
    }
  }

  componentDidUpdate(prevProps) {
    const { selected_group_level_item } = this.props.group_level;
    if (
      prevProps.group_level.selected_group_level_item.id !==
      selected_group_level_item.id
    ) {
      this.props.form.setFieldsValue({
        name: selected_group_level_item.name,
        description: selected_group_level_item.description,
      });
    }
  }

  componentWillUnmount() {
    this.props.resetSelectedGroupLevelItem();
  }

  handleCompanyFilterDropdownSelect(id) {
    this.props.resetGroupLevelData([1, 2, 3, 4]);
    this.props.resetSelectedGroupLevelItem();
    this.props.fetchCompanyGroup(id);
    this.props.fetchGroupLevelData(1, id);
    this.setState({
      selectedCompanyId: id,
      selectedGroupLevel1Item: null,
      selectedGroupLevel2Item: null,
      selectedGroupLevel3Item: null,
      selectedGroupLevel4Item: null,
    });
  }

  handleGroupDropdownSelect(id, level, item) {
    this.setState({ [`selectedGroupLevel${level}Item`]: item });
    this.props.setGroupLevelItem({ ...item });
    if (level === 1) {
      this.setState({
        selectedGroupLevel2Item: null,
        selectedGroupLevel3Item: null,
        selectedGroupLevel4Item: null,
      });
      this.props.fetchGroupLevelData(
        level,
        this.props.current_user.data.is_system_admin
          ? this.state.selectedCompanyId
          : this.props.current_user.data.company_id
      );
      this.props.fetchGroupLevelData(level + 1, id);
      this.props.resetGroupLevelData([3, 4]);
    } else if (level === 2) {
      this.setState({
        selectedGroupLevel3Item: null,
        selectedGroupLevel4Item: null,
      });
      this.props.fetchGroupLevelData(level, item.parent_id);
      this.props.fetchGroupLevelData(level + 1, id);
      this.props.resetGroupLevelData([4]);
    } else if (level === 3) {
      this.setState({ selectedGroupLevel4Item: null });
      this.props.fetchGroupLevelData(level, item.parent_id);
      this.props.fetchGroupLevelData(level + 1, id);
    } else {
      return;
    }
  }

  handleFormSubmit(e) {
    e.preventDefault();
    this.props.form.validateFields(async (err, value) => {
      if (!err) {
        const { id, level } = this.props.group_level.selected_group_level_item;
        this.setState({ isSubmitting: true });
        try {
          const formData = { ...value, id };
          await axios.put('/api/group_level', formData, authorizeRequest());
          this.props.setGroupLevelItem({ ...formData, level });
          this.setState({ [`selectedGroupLevel${level}Item`]: formData });
          notification.success({
            message: 'Level information has been updated',
          });
        } catch (err) {
          notification.error({
            message: 'Level information could not be updated',
          });
        }
        this.setState({ isModifying: false, isSubmitting: false });
      }
    });
  }

  handleModify() {
    this.setState({ isModifying: true });
  }

  renderLoader() {
    return <Loader delay={1000} height='100%' tip='' />;
  }

  renderContent() {
    const { selected_group_level_item } = this.props.group_level;
    const { getFieldDecorator, isFieldsTouched } = this.props.form;
    return (
      <React.Fragment>
        <CompanyFilterDropdown
          companyList={this.props.companies.data}
          fetching={this.props.company_group.is_fetching}
          onSelect={this.handleCompanyFilterDropdownSelect}
        />
        <GroupLevelDropdownWrapper
          companyGroup={this.props.company_group}
          groupLevel={this.props.group_level}
          height='78%'
          onSelect={this.handleGroupDropdownSelect}
          selectedGroupLevelItem={
            this.props.group_level.selected_group_level_item
          }
          selectedGroupLevel1Item={this.state.selectedGroupLevel1Item}
          selectedGroupLevel2Item={this.state.selectedGroupLevel2Item}
          selectedGroupLevel3Item={this.state.selectedGroupLevel3Item}
          selectedGroupLevel4Item={this.state.selectedGroupLevel4Item}
        >
          <Form onSubmit={this.handleFormSubmit}>
            <Form.Item required label='Name'>
              {getFieldDecorator('name', {
                rules: [
                  { required: true, message: 'Please enter the level name' },
                ],
                initialValue: selected_group_level_item.name,
              })(
                <Input
                  autoComplete='off'
                  className={styles.Input}
                  disabled={
                    Object.entries(selected_group_level_item).length === 0
                  }
                  onChange={this.handleModify}
                />
              )}
            </Form.Item>
            <Form.Item label='Description'>
              {getFieldDecorator('description', {
                initialValue: selected_group_level_item.description,
              })(
                <TextArea
                  autoComplete='off'
                  className={styles.Input}
                  disabled={
                    Object.entries(selected_group_level_item).length === 0
                  }
                  onChange={this.handleModify}
                />
              )}
            </Form.Item>
            <Button
              disabled={!isFieldsTouched() || !this.state.isModifying}
              htmlType='submit'
              icon={this.state.isSubmitting ? 'loading' : 'save'}
              type='primary'
            >
              Save
            </Button>
          </Form>
        </GroupLevelDropdownWrapper>
      </React.Fragment>
    );
  }

  render() {
    return (
      <div className={styles.Container}>
        {this.props.current_user.data.is_system_admin &&
        !this.props.companies.data.length
          ? this.renderLoader()
          : this.renderContent()}
      </div>
    );
  }
}

function mapStateToProps({
  companies,
  company_group,
  current_user,
  group_level,
}) {
  return {
    companies,
    company_group,
    current_user,
    group_level,
  };
}

export default withAdmin(
  connect(mapStateToProps, {
    fetchCompanyList,
    fetchCompanyGroup,
    fetchGroupLevelData,
    resetGroupLevelData,
    resetSelectedGroupLevelItem,
    setGroupLevelItem,
  })(Form.create({ name: 'group-info' })(GroupInfo))
);
