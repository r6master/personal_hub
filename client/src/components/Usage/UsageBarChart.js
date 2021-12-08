import React from "react"
import { Bar } from "react-chartjs-2";

  export const options = {
    plugins: {
        legend: {
          display: false
        }
      },
        scales: {
    yAxes: {
      // title:{
      //   display:true,
      //   text:"space"
      // },
      beginAtZero:true,
      grid:{
        display:false
      }
    },
    xAxes: {
      title:{
        display:true,
        text:"days"
      },
      beginAtZero:true,
      grid:{
        display:false
      }
    }
  },
      responsive:false
}

const UsageBarChart = ({ month, dataTitle, usageStats}) => {
  const spaceDataset = usageStats.map((data)=>{
    return { x:data.day, y:data.users } 
    })

    const daysInMonth = [...Array(month+1).keys()].slice(1);

    const spaceData = {
        labels: daysInMonth,
        datasets: [
          {
            // backgroundColor: 'rgba(255,99,132,0.2)',
            backgroundColor: 'rgba(255,67,66)',
            borderColor: 'rgba(255,99,132,1)',
            borderWidth: 1,
            hoverBackgroundColor: 'rgba(255,99,132,0.4)',
            hoverBorderColor: 'rgba(255,99,132,1)',
            data: spaceDataset
          }
        ]
      };
    const userData = {
        labels: daysInMonth,
        datasets: [
          {
            // backgroundColor: 'rgba(72, 113, 247,0.2)',
            backgroundColor: '#1990FF',
            borderColor: 'rgba(72, 113, 247,1)',
            borderWidth: 1,
            hoverBackgroundColor: 'rgba(72, 113, 247,0.4)',
            hoverBorderColor: 'rgba(72, 113, 247,1)',
            data: spaceDataset
            // data: [{x:1,y:20},{x:2,y:10},{x:3,y:40},{x:4,y:60}]
          }
        ]
      };

    return (
      <>
        <Bar
          data={dataTitle==='space' ? spaceData : userData} 
          width={1000}
          height={170}
          options={options}
        />
        </>
    )
}

export default UsageBarChart


        {/* <div className={styles.ChartContainer}>
            <div className={styles.ChartHeader}>
            <Typography variant='subtitle1' style={UsageLabel}>Space</Typography>
            <DesktopDatePicker
                label="Date"
                views={['month', 'year']}
                value={spaceDate}
                inputFormat='yyyy-MM'
                onChange={handleSpaceDateChange}
                renderInput={(params) => <TextField {...params} />}
            />
           <Typography variant='subtitle1' style={UsageLabel}>Space</Typography>
            </div>
            <div className={styles.Chart}>
            <UsageBarChart dataTitle={"space"} month={getDaysInMonth(spaceDate)} usageStats={space}/>
            </div>
        </div>
        <div className={styles.ChartContainer}>
            <div className={styles.ChartHeader}>
            <Typography variant='subtitle1' style={UsageLabel}>User</Typography>
            <DesktopDatePicker
                label="Date"
                views={['month', 'year']}
                value={userDate}
                inputFormat='yyyy-MM'
                onChange={handleUserDateChange}
                renderInput={(params) => <TextField {...params} />}
            />
            </div>
            <div className={styles.Chart}>
            <UsageBarChart dataTitle={"user"} month={getDaysInMonth(userDate)} usageStats={space}/>
            </div>
        </div> */}
