import React, { Component } from 'react';
import { Breadcrumb, Form, Select } from 'antd';
import styles from './GroupLevelDropdown.module.css';

const { Option } = Select;

class GroupLevelDropdown extends Component {
  onSelectChange(id, level, item) {
    if (this.props.onSelect) {
      return this.props.onSelect(id, level, item);
    }
  }

  renderDropdown() {
    return this.props.companyGroup.data.map(({ level, name }) => (
      <div className={styles.Dropdown} key={level}>
        <Form.Item label={`Level ${level} ${name}`}>
          <Select
            className={styles.Input}
            value={
              this.props[`selectedGroupLevel${level}Item`]
                ? this.props[`selectedGroupLevel${level}Item`].name
                : `Select a(n) ${name}`
            }
            onChange={(id, option) =>
              this.onSelectChange(id, option.props.level, option.props.data)
            }
          >
            {this.props.groupLevel[`level_${level}_data`].map(
              ({ description, id, level, name, parent_id }) => (
                <Option
                  data={{ description, id, level, name, parent_id }}
                  key={id}
                  level={level}
                >
                  {name}
                </Option>
              )
            )}
          </Select>
        </Form.Item>
      </div>
    ));
  }

  renderGroupLevelDetail() {
    const {
      selectedGroupLevel1Item,
      selectedGroupLevel2Item,
      selectedGroupLevel3Item,
      selectedGroupLevel4Item,
    } = this.props;
    return (
      <Form.Item label='Group Info'>
        <Breadcrumb separator='>'>
          <Breadcrumb.Item>{selectedGroupLevel1Item?.name}</Breadcrumb.Item>
          <Breadcrumb.Item>{selectedGroupLevel2Item?.name}</Breadcrumb.Item>
          <Breadcrumb.Item>{selectedGroupLevel3Item?.name}</Breadcrumb.Item>
          <Breadcrumb.Item>{selectedGroupLevel4Item?.name}</Breadcrumb.Item>
        </Breadcrumb>
      </Form.Item>
    );
  }

  render() {
    return (
      <React.Fragment>
        <div className={styles.DropdownContainer}>{this.renderDropdown()}</div>
        {this.props.selectedGroupLevelItem.id && this.renderGroupLevelDetail()}
      </React.Fragment>
    );
  }
}

export default GroupLevelDropdown;
