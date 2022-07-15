import * as React from 'react';
import { useSelector } from 'react-redux';
import SelectBaseFrame from './BaseFrame';

const CompanySelectBox = props => {
    const { onClick, companyID } = props;
    const companies = useSelector(state => state.companies.companies);
    const [companyList, setCompanyList] = React.useState([]);

    React.useEffect(async () => {
        const list = companies.map(element => {
            return { type: element.id, name: element.name };
        });
        setCompanyList(list);
    }, [companies]);

    return (
        <>
            {companyList.length > 0 && (
                <div className="OptionFrame">
                    <SelectBaseFrame
                        title="Content Type"
                        width="160px"
                        height="2.25rem"
                        item={companyList}
                        icon={null}
                        onClick={onClick}
                        optionType="status"
                        activateOption={companyID}
                    />
                </div>
            )}
        </>
    );
};

export default CompanySelectBox;
