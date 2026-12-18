namespace Storefront.Services.Exceptions;

public class NotFoundException(string resource, object key)
    : Exception($"{resource} '{key}' was not found.");
