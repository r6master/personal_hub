import React, { Component } from 'react';
import { connect } from 'react-redux';
import axios from 'axios';
import { Button, Form, Input, message } from 'antd';
import CompanyFilter from '../CompanyFilter';
import GroupLevelDropdownWrapper from '../GroupLevelDropdownWrapper';
import { setGroupLevelItem } from '../../actions';
import requireAdmin from '../../utils/requireAdmin';
import { authorizeRequest } from '../../utils/token';
import styles from './GroupInfo.module.css';

const { TextArea } = Input;

class GroupInfo extends Component {
  constructor(props) {
    super(props);
    this.state = {
      isModifying: false,
      isSubmitting: false
    };
    this.handleFormSubmit = this.handleFormSubmit.bind(this);
  }

  componentDidUpdate(prevProps) {
    const { selected_group_level_item } = this.props.group_level;
    if (prevProps.group_level.selected_group_level_item.id !== selected_group_level_item.id) {
      this.props.form.setFieldsValue({
        name: selected_group_level_item.name,
        description: selected_group_level_item.description
      });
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
          message.success('Level information has been updated');
        } catch (err) {
          message.error('Something went wrong! Level information could not be updated');
        }
        this.setState({ isModifying: false, isSubmitting: false });
      }
    });
  }

  render() {
    const { selected_group_level_item } = this.props.group_level;
    const { is_fetching } = this.props.company_group;
    const { getFieldDecorator, isFieldsTouched } = this.props.form;

    return (
      <>
        {this.props.current_user.data.is_system_admin && (
          <>
            <Form.Item label='Company'>
              <CompanyFilter fetching={is_fetching} />
            </Form.Item>
          </>
        )}
        <GroupLevelDropdownWrapper height='78%'>
          <Form onSubmit={this.handleFormSubmit}>
            <Form.Item required label='Name'>
              {getFieldDecorator('name',
                {
                  rules: [{ required: true, message: 'Please enter the level name' }],
                  initialValue: selected_group_level_item.name
                })(
                  <Input
                    autoComplete='off'
                    className={styles.Input}
                    disabled={Object.entries(selected_group_level_item).length === 0}
                    onChange={() => this.setState({ isModifying: true })}
                  />
                )}
            </Form.Item>
            <Form.Item label='Description'>
              {getFieldDecorator('description', { initialValue: selected_group_level_item.description })(
                <TextArea
                  autoComplete='off'
                  className={styles.Input}
                  disabled={Object.entries(selected_group_level_item).length === 0}
                  onChange={() => this.setState({ isModifying: true })}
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
      </>
    );
  }
}

function mapStateToProps({ current_user, company_group, group_level }) {
  return {
    current_user,
    company_group,
    group_level
  }
}

export default requireAdmin(connect(mapStateToProps, { setGroupLevelItem })(Form.create({ name: 'group-info' })(GroupInfo)));