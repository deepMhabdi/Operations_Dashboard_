import { Button, Descriptions, Drawer, Result, Tag, Typography } from "antd";
import type { Call } from "@shared/types";
import { useGetCallQuery } from "./api";
import { formatDuration, formatIst } from "./format";

const OUTCOME_LABEL: Record<Call["outcome"], string> = {
  booked: "Booked",
  answered: "Answered",
  handed_off: "Handed off",
  missed: "Missed",
};

interface CallDetailDrawerProps {
  callId: string | undefined;
  onClose: () => void;
}

export function CallDetailDrawer({ callId, onClose }: CallDetailDrawerProps) {
  const { data, isFetching, isError, error, refetch } = useGetCallQuery(callId ?? "", {
    skip: !callId,
  });

  return (
    <Drawer
      title={data ? data.callerName : "Call"}
      open={Boolean(callId)}
      onClose={onClose}
      width={window.innerWidth < 768 ? "100vw" : 480}
    >
      {isFetching && <Typography.Text>Loading call…</Typography.Text>}
      {isError && (
        <Result
          status={error && "status" in error && error.status === 404 ? "404" : "error"}
          title={error && "status" in error && error.status === 404 ? "Call not found" : "Could not load call"}
          extra={
            <Button type="primary" onClick={() => void refetch()} loading={isFetching}>
              Retry
            </Button>
          }
        />
      )}
      {data && (
        <>
          <Descriptions column={1} size="small">
            <Descriptions.Item label="Number">{data.callerNumber}</Descriptions.Item>
            <Descriptions.Item label="Start (IST)">
              {formatIst(data.startTime)}
            </Descriptions.Item>
            <Descriptions.Item label="Duration">
              {formatDuration(data.durationSec)}
            </Descriptions.Item>
            <Descriptions.Item label="Language">{data.language}</Descriptions.Item>
            <Descriptions.Item label="Outcome">
              <Tag
                color={
                  data.outcome === "handed_off" || data.outcome === "missed"
                    ? "orange"
                    : "blue"
                }
              >
                {OUTCOME_LABEL[data.outcome]}
              </Tag>
            </Descriptions.Item>
          </Descriptions>

          {data.booking && (
            <>
              <Typography.Title level={5}>Booking</Typography.Title>
              <Descriptions column={1} size="small">
                <Descriptions.Item label="Patient">
                  {data.booking.patientName}
                </Descriptions.Item>
                <Descriptions.Item label="Service">
                  {data.booking.service}
                </Descriptions.Item>
                <Descriptions.Item label="Doctor">
                  {data.booking.doctorName}
                </Descriptions.Item>
                <Descriptions.Item label="Appointment (IST)">
                  {formatIst(data.booking.appointmentTime)}
                </Descriptions.Item>
              </Descriptions>
            </>
          )}

          <Typography.Title level={5}>Transcript</Typography.Title>
          {data.transcript.length === 0 ? (
            <Typography.Text type="secondary">No transcript.</Typography.Text>
          ) : (
            <div className="transcript">
              {data.transcript.map((line, index) => (
                <div
                  key={index}
                  className={
                    line.speaker === "agent" ? "bubble bubble-agent" : "bubble bubble-caller"
                  }
                >
                  {line.text}
                </div>
              ))}
            </div>
          )}
        </>
      )}
    </Drawer>
  );
}
