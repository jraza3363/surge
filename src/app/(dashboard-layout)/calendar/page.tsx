export default function CalendarPage() {
  return (
    <div className="p-6">
      <h1 className="text-4xl mb-6">Calendar</h1>
      <div className="rounded-xl">
        <iframe
          src="https://embed.styledcalendar.com/#sXsNKc3f810rHyQDYojZ"
          title="Styled Calendar"
          className="styled-calendar-container"
          style={{ width: "100%", height: "100vh", border: "none" }}
          data-cy="calendar-embed-iframe"
        ></iframe>
      </div>
    </div>
  );
}
