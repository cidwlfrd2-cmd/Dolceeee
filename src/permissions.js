const { PermissionFlagsBits } = require('discord.js');

function memberHasRole(interaction, roleId) {
  const roles = interaction.member?.roles;
  return Array.isArray(roles)
    ? roles.includes(roleId)
    : roles?.cache?.has(roleId) ?? false;
}

async function interactionHasCurrentRole(interaction, roleId) {
  if (!roleId || !interaction.guild?.members?.fetch) return false;
  try {
    const member = await interaction.guild.members.fetch(interaction.user.id, { force: true });
    return member.roles.cache.has(roleId);
  } catch (error) {
    return false;
  }
}

function isStaff(interaction, settings = {}) {
  const staffRoleIds = [settings?.staffRoleId, settings?.ownerRoleId, settings?.adminRoleId].filter(Boolean);
  if (staffRoleIds.length) {
    return staffRoleIds.some((roleId) => memberHasRole(interaction, roleId))
      || interaction.memberPermissions?.has(PermissionFlagsBits.Administrator);
  }
  return interaction.memberPermissions?.has(PermissionFlagsBits.ManageMessages) ?? false;
}

function isOrderStaff(interaction, settings = {}) {
  const orderRoleIds = [settings?.adminRoleId, settings?.staffRoleId, settings?.ownerRoleId].filter(Boolean);
  if (!orderRoleIds.length) return isStaff(interaction, settings);
  return orderRoleIds.some((roleId) => memberHasRole(interaction, roleId))
    || interaction.memberPermissions?.has(PermissionFlagsBits.Administrator);
}

function hasConfiguredOwnerRole(interaction, settings = {}) {
  return Boolean(settings?.ownerRoleId && memberHasRole(interaction, settings.ownerRoleId));
}

module.exports = {
  memberHasRole,
  interactionHasCurrentRole,
  isStaff,
  isOrderStaff,
  hasConfiguredOwnerRole,
};
