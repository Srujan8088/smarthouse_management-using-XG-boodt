import pandas as pd
from datetime import datetime, timedelta

df = pd.read_csv('HomeC.csv', delimiter=',', header=0,)  # Adjust the delimiter and data type according to your file

start_time = datetime(2016, 1, 1, 0, 0, 0)  # January 1, 2016 at 00:00:00

# For index 0, we want 00:58:00, so add 58 minutes to start time
df['time'] = start_time + pd.to_timedelta(df.index + 58, unit='m')

df.head()

df.to_csv('data1.csv', index=False,sep=",")
