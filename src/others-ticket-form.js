function parseOthersTicketForm(input) {
  const type = input?.type?.trim();
  if (!type) {
    return { error: 'Please describe your request.' };
  }
  return { value: { type } };
}

module.exports = { parseOthersTicketForm };
