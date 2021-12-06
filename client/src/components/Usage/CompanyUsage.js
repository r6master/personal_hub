import React, { useEffect, useState } from "react"
import { useDispatch, useSelector } from "react-redux"
import { fetchCompanyList, fetchSystemUsageData } from "../../actions";
import CompanyFilterDropdown from "../CompanyFilterDropdown";
import Typography from '@mui/material/Typography';
import Loader from "../Loader";
import { BorderLinearProgress, BorderLinearProgressRed, UsageLabel, UsagePercent } from "./UsageStyles";
import styles from './Usage.module.css'
import { TextField } from "@mui/material";
import AdapterDateFns from '@mui/lab/AdapterDateFns';
import LocalizationProvider from '@mui/lab/LocalizationProvider';
import DesktopDatePicker from '@mui/lab/DesktopDatePicker';


// mock data
const systemUsage = {
    storage:{current: Math.floor(Math.random()*100),max:10},
    streaming:{current: Math.floor(Math.random()*100),max:100},
    guide:{current:20,max:100},
    user:{current: 100,max:100},
}
const companyList =[
    "Bowman","SNU"
]

const CompanyUsage = () => {
    // const [value, setValue] = useState(new Date())
    const [value, setValue] = useState(null)
    const handleChange = (newValue) => {
        setValue(newValue);
      };

    const dispatch = useDispatch();


const companyList = useSelector(state => state.companies.data);
const currentUser = useSelector(state => state.current_user.data);
// const systemUsage = useSelector(state => state.system_usage.data);

const handleSelect = id => dispatch(fetchSystemUsageData(id,null))

useEffect(()=>{
    const fetchData = async () => {
        if(!currentUser) return;
        if(currentUser.is_system_admin){
            const request = await dispatch(fetchCompanyList())
            
        } 
    }
    fetchData()

},[dispatch,currentUser])

// useEffect(()=>{
//     console.log("usage",systemUsage)
//     console.log('user',currentUser)
// },[systemUsage])

return (
    <div className={styles.Container}>
        {currentUser.is_system_admin && !companyList.length ? (
           <Loader delay={1000} height='100%' tip=''/> 
        ): (
            <>
            <CompanyFilterDropdown companyList={companyList} onSelect={handleSelect}/>
            {Object.keys(systemUsage).map((item,index)=>{
                const getLabel = () => {
                    if (item === 'storage') {
                      return `Storage`;
                    } else if (item === 'streaming') {
                      return `Streaming`;
                    } else if (item === 'guide'){
                        return `Guide`
                    }else {
                      return `User`
                  }
                };
                const getPercentage = () => {
                    if(item === 'storage'){
                        return (`${(systemUsage[item].current/100) * 100}% (${systemUsage[item].current/10}GB of 10GB) used`);
                    } else if (item === 'streaming'){
                        return (`${(systemUsage[item].current/100) * 100}% (${systemUsage[item].current}min of 100min) used`);
                    } else if (item === 'guide'){
                        return (`${(systemUsage[item].current/100) * 100}% (${systemUsage[item].current}ea of 100ea) used`);
                    } else {
                        return (`${(systemUsage[item].current/100) * 100}% (${systemUsage[item].current}ea of 100ea) used`);
                    }
                }
                return (<div className={styles.ProgressContainer} key={index}>
                    <Typography variant='subtitle1' style={UsageLabel}>{getLabel()}</Typography>
                    {systemUsage[item].current < 80 ? <BorderLinearProgress variant="determinate" value={systemUsage[item].current}/> 
                    :<BorderLinearProgressRed variant="determinate" value={systemUsage[item].current} />
                }
                   <Typography variant='caption' style={UsagePercent}>{getPercentage()}</Typography>
                </div>)
            })}

            
<LocalizationProvider dateAdapter={AdapterDateFns}>
  <DesktopDatePicker
    label="Date"
    views={['year', 'month']}
    value={value}
    // inputFormat='yyyy-mm'
    onChange={(newValue) => {
      setValue(newValue);
    }}
    renderInput={(params) => <TextField {...params} />}
  />
</LocalizationProvider>            
            </>
        )}
    </div>
)

}

export default CompanyUsage

